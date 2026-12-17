import React, { useState, useEffect, useMemo } from 'react';

const SIM_PROFILES = {
  'trig-circle': {
    label: 'Đường tròn lượng giác & Sóng sin',
    appHint: 'Ứng dụng: Đo góc nghiêng mái nhà, tính pha dòng điện xoay chiều và dao động cầu treo.',
    sliders: [
      { label: 'Góc α (°)', min: 0, max: 360, step: 5, def: 30 },
      { label: 'Đối xứng (0: Tắt, 1: Bật)', min: 0, max: 1, step: 1, def: 1 },
      { label: 'Bán kính R', min: 1, max: 5, step: 1, def: 1 },
    ],
  },
  'function-graph': {
    label: 'Đồ thị hàm số & Cực trị thực tiễn',
    appHint: 'Ứng dụng: Tìm độ cao tối đa khi ném bóng, tối ưu lợi nhuận kinh doanh và lãi kép.',
    sliders: [
      { label: 'Hệ số a (×0.2)', min: -5, max: 5, step: 1, def: 2 },
      { label: 'Hệ số b', min: -4, max: 4, step: 1, def: 0 },
      { label: 'Hằng số c', min: -3, max: 3, step: 1, def: -1 },
    ],
  },
  'vector-2d': {
    label: 'Vectơ trong mặt phẳng',
    appHint: 'Thay đổi góc và độ dài để quan sát phép cộng hai vectơ theo quy tắc hình bình hành.',
    sliders: [
      { label: 'Góc vectơ u (°)', min: 0, max: 180, step: 5, def: 25 },
      { label: 'Độ dài vectơ u', min: 1, max: 10, step: 1, def: 6 },
      { label: 'Góc vectơ v (°)', min: 0, max: 180, step: 5, def: 75 },
    ],
  },
  'calculus-integral': {
    label: 'Tiếp tuyến đạo hàm & Tích phân diện tích',
    appHint: 'Ứng dụng: Đọc tốc độ tức thời trên công-tơ-mét và tính diện tích đất cong không đều.',
    sliders: [
      { label: 'Hoành độ x₀ (×0.2)', min: -10, max: 10, step: 1, def: 5 },
      { label: 'Số dải chia Riemann n', min: 4, max: 24, step: 2, def: 8 },
      { label: 'Độ cong k', min: 1, max: 4, step: 1, def: 2 },
    ],
  },
  'stats-chart': {
    label: 'Biểu đồ phân bố & Độ phân tán số liệu',
    appHint: 'Ứng dụng: Đánh giá sự đồng đều của điểm thi lớp học hoặc sai số kích thước linh kiện.',
    sliders: [
      { label: 'Trung bình μ', min: 4, max: 9, step: 1, def: 7 },
      { label: 'Độ lệch chuẩn σ (×0.5)', min: 1, max: 6, step: 1, def: 2 },
      { label: 'Cỡ mẫu (×10)', min: 2, max: 10, step: 1, def: 5 },
    ],
  },
  'kinematics-motion': {
    label: 'Quỹ đạo chuyển động & Tầm bay xa',
    appHint: 'Ứng dụng: Tính khoảng cách phanh xe an toàn và góc phun nước / sút bóng xa nhất (45°).',
    sliders: [
      { label: 'Vận tốc đầu v₀ (m/s)', min: 10, max: 40, step: 2, def: 24 },
      { label: 'Góc ném α (°)', min: 15, max: 75, step: 5, def: 45 },
      { label: 'Gia tốc g (m/s²)', min: 8, max: 12, step: 1, def: 10 },
    ],
  },
  'newton-forces': {
    label: 'Mặt phẳng nghiêng, Ma sát & Hợp lực',
    appHint: 'Ứng dụng: Thiết kế dốc xe lăn vừa sức đẩy và tính lực hãm phanh trên đường dốc.',
    sliders: [
      { label: 'Góc nghiêng α (°)', min: 10, max: 45, step: 5, def: 25 },
      { label: 'Lực kéo F (N)', min: 10, max: 120, step: 5, def: 65 },
      { label: 'Hệ số ma sát μ (×0.05)', min: 1, max: 10, step: 1, def: 4 },
    ],
  },
  'pendulum-wave': {
    label: 'Dao động điều hòa & Sóng cơ',
    appHint: 'Ứng dụng: Giải thích nhịp đồng hồ quả lắc, giảm xóc ô tô và sóng âm đàn ghi-ta.',
    sliders: [
      { label: 'Pha góc ωt (°)', min: 0, max: 360, step: 10, def: 60 },
      { label: 'Biên độ A (cm)', min: 2, max: 10, step: 1, def: 6 },
      { label: 'Tần số f (Hz)', min: 1, max: 5, step: 1, def: 2 },
    ],
  },
  'circuit-ohm': {
    label: 'Mạch điện, Định luật Ohm & Công suất điện',
    appHint: 'Ứng dụng: Chọn aptomat phù hợp cho máy lạnh/bếp từ và ước tính số điện tiêu thụ.',
    sliders: [
      { label: 'Hiệu điện thế U (V)', min: 6, max: 220, step: 6, def: 24 },
      { label: 'Điện trở R (Ω)', min: 4, max: 60, step: 2, def: 12 },
      { label: 'Thời gian bật (giờ)', min: 1, max: 12, step: 1, def: 4 },
    ],
  },
  'thermo-gas': {
    label: 'Khí lí tưởng & Pít-tông nhiệt động lực',
    appHint: 'Ứng dụng: Giải thích vì sao không nên bơm lốp xe quá căng vào mùa hè nắng nóng.',
    sliders: [
      { label: 'Nhiệt độ T (K)', min: 250, max: 500, step: 25, def: 300 },
      { label: 'Thể tích V (L)', min: 2, max: 10, step: 1, def: 5 },
      { label: 'Lượng khí n (mol)', min: 1, max: 4, step: 1, def: 2 },
    ],
  },
  'nuclear-decay': {
    label: 'Đường cong phân rã phóng xạ',
    appHint: 'Ứng dụng: Định tuổi cổ vật bằng đồng vị Carbon-14 và tính liều xạ trị y học.',
    sliders: [
      { label: 'Số chu kì đã qua (t/T)', min: 0, max: 5, step: 1, def: 2 },
      { label: 'Lượng ban đầu N₀ (%)', min: 100, max: 100, step: 1, def: 100 },
      { label: 'Chu kì bán rã T (năm)', min: 10, max: 100, step: 10, def: 50 },
    ],
  },
  'atom-orbitals': {
    label: 'Mô hình lớp vỏ Electron nguyên tử',
    appHint: 'Ứng dụng: Nhìn số electron lớp ngoài cùng để biết ngay tính kim loại, phi kim hay khí hiếm.',
    sliders: [
      { label: 'Số hiệu nguyên tử Z', min: 1, max: 18, step: 1, def: 11 },
      { label: 'Góc quay electron (°)', min: 0, max: 360, step: 15, def: 45 },
      { label: 'Ion (-1..+1)', min: -1, max: 1, step: 1, def: 0 },
    ],
  },
  'chem-equilibrium': {
    label: 'Cân bằng hóa học 2NO₂ ⇌ N₂O₄',
    appHint: 'Ứng dụng: Chọn áp suất và nhiệt độ tối ưu khi sản xuất phân đạm amoniac (NH₃).',
    sliders: [
      { label: 'Nhiệt độ (°C)', min: 0, max: 100, step: 5, def: 45 },
      { label: 'Áp suất (atm)', min: 1, max: 5, step: 1, def: 2 },
      { label: 'Xúc tác (0/1)', min: 0, max: 1, step: 1, def: 1 },
    ],
  },
  'ph-titration': {
    label: 'Thang đo pH & Chất chỉ thị màu',
    appHint: 'Ứng dụng: Kiểm tra độ chua đất trồng, nước uống và cân bằng acid dạ dày.',
    sliders: [
      { label: 'Giá trị pH', min: 1, max: 14, step: 1, def: 7 },
      { label: 'Thể tích dd (mL)', min: 10, max: 100, step: 10, def: 50 },
      { label: 'Nhiệt độ (°C)', min: 20, max: 40, step: 5, def: 25 },
    ],
  },
  'redox-battery': {
    label: 'Pin điện hóa & Dòng electron',
    appHint: 'Ứng dụng: Nguyên lí pin điện thoại, ắc quy xe máy và gắn kẽm chống rỉ vỏ tàu biển.',
    sliders: [
      { label: 'Cặp cực (1:Zn-Cu, 2:Fe-Cu, 3:Mg-Cu)', min: 1, max: 3, step: 1, def: 1 },
      { label: 'Nồng độ muối (×0.2M)', min: 1, max: 5, step: 1, def: 3 },
      { label: 'Pha chạy electron (°)', min: 0, max: 360, step: 15, def: 90 },
    ],
  },
  'organic-structure': {
    label: 'Chuyển hóa Hữu cơ & Ứng dụng đời sống',
    appHint: 'Lắp ghép mạch carbon và nhóm chức để nhận diện các khung phân tử hữu cơ quen thuộc.',
    sliders: [
      { label: 'Số nguyên tử C', min: 1, max: 8, step: 1, def: 3 },
      { label: 'Số nhánh carbon', min: 0, max: 4, step: 1, def: 1 },
      { label: 'Nhóm chức (1–4)', min: 1, max: 4, step: 1, def: 2 },
    ],
  },
  'chemical-bonding': {
    label: 'Liên kết ion và cộng hóa trị',
    appHint: 'So sánh electron được chuyển giao trong NaCl với cặp electron dùng chung trong H₂.',
    sliders: [
      { label: 'Kiểu liên kết (1–3)', min: 1, max: 3, step: 1, def: 1 },
      { label: 'Độ lệch mật độ e⁻ (%)', min: 0, max: 100, step: 5, def: 80 },
      { label: 'Khoảng cách hai hạt (pm)', min: 50, max: 250, step: 10, def: 150 },
    ],
  },
  'periodic-trends': {
    label: 'Xu hướng tuần hoàn',
    appHint: 'Theo dõi bán kính nguyên tử và lực hút electron khi đi qua một chu kì.',
    sliders: [
      { label: 'Số hiệu nguyên tử Z', min: 3, max: 18, step: 1, def: 11 },
      { label: 'Chu kì (1–3)', min: 1, max: 3, step: 1, def: 3 },
      { label: 'Chiều xem (0: ngang, 1: dọc)', min: 0, max: 1, step: 1, def: 0 },
    ],
  },
  'reaction-energy': {
    label: 'Năng lượng phản ứng',
    appHint: 'So sánh mức năng lượng chất phản ứng, trạng thái chuyển tiếp và sản phẩm.',
    sliders: [
      { label: 'Tiến trình phản ứng (%)', min: 0, max: 100, step: 5, def: 50 },
      { label: 'Biến thiên enthalpy ΔH (kJ/mol)', min: -100, max: 100, step: 10, def: -40 },
      { label: 'Năng lượng hoạt hóa Eₐ (kJ/mol)', min: 10, max: 100, step: 5, def: 50 },
    ],
  },
  'reaction-rate': {
    label: 'Tốc độ phản ứng và va chạm',
    appHint: 'Thay đổi nhiệt độ, nồng độ và chất xúc tác để quan sát số va chạm hiệu quả.',
    sliders: [
      { label: 'Nhiệt độ (°C)', min: 20, max: 80, step: 5, def: 40 },
      { label: 'Nồng độ tương đối', min: 1, max: 5, step: 1, def: 2 },
      { label: 'Xúc tác (0: không, 1: có)', min: 0, max: 1, step: 1, def: 0 },
    ],
  },
  'gas-equilibrium': {
    label: 'Cân bằng động trong hệ khí',
    appHint: 'Mô hình A ⇌ B: khi cân bằng, hai chiều vẫn diễn ra nhưng tốc độ bằng nhau.',
    sliders: [
      { label: 'Nhiệt độ (°C)', min: 0, max: 100, step: 5, def: 40 },
      { label: 'Áp suất (atm)', min: 1, max: 5, step: 1, def: 2 },
      { label: 'Tỉ lệ ban đầu A (%)', min: 10, max: 90, step: 5, def: 60 },
    ],
  },
  'electric-field': {
    label: 'Điện trường và lực Coulomb',
    appHint: 'Quan sát chiều lực, đường điện trường và ảnh hưởng của khoảng cách giữa hai điện tích.',
    sliders: [
      { label: 'Điện tích q₁ (μC)', min: -5, max: 5, step: 1, def: 2 },
      { label: 'Điện tích q₂ (μC)', min: -5, max: 5, step: 1, def: -2 },
      { label: 'Khoảng cách r (cm)', min: 2, max: 10, step: 1, def: 5 },
    ],
  },
  'magnetic-field': {
    label: 'Từ trường và cảm ứng điện từ',
    appHint: 'Điều chỉnh dòng điện và góc khung dây để thấy từ trường và từ thông biến đổi.',
    sliders: [
      { label: 'Dòng điện I (A)', min: 1, max: 10, step: 1, def: 4 },
      { label: 'Số vòng dây (×10)', min: 1, max: 10, step: 1, def: 5 },
      { label: 'Góc khung dây (°)', min: 0, max: 180, step: 10, def: 30 },
    ],
  },
  'circular-motion': {
    label: 'Chuyển động tròn và lực hướng tâm',
    appHint: 'Bán kính và tốc độ góc quyết định gia tốc hướng tâm; lực hướng vào tâm giữ vật trên quỹ đạo.',
    sliders: [
      { label: 'Bán kính r (m)', min: 1, max: 10, step: 1, def: 4 },
      { label: 'Tốc độ góc ω (rad/s)', min: 1, max: 8, step: 1, def: 3 },
      { label: 'Khối lượng m (kg)', min: 1, max: 10, step: 1, def: 2 },
    ],
  },
  'spring-motion': {
    label: 'Lò xo, biến dạng đàn hồi và định luật Hooke',
    appHint: 'Mô hình hóa độ lớn lực đàn hồi theo F = kx; chiều lực luôn ngược với biến dạng.',
    sliders: [
      { label: 'Độ cứng k (N/m)', min: 10, max: 100, step: 10, def: 50 },
      { label: 'Độ biến dạng x (cm)', min: 1, max: 10, step: 1, def: 4 },
      { label: 'Khối lượng vật (kg)', min: 1, max: 10, step: 1, def: 2 },
    ],
  },
  'fluid-pressure': {
    label: 'Áp suất chất lỏng theo độ sâu',
    appHint: 'Áp suất thủy tĩnh p = ρgh tăng theo độ sâu và khối lượng riêng của chất lỏng.',
    sliders: [
      { label: 'Độ sâu h (m)', min: 1, max: 10, step: 1, def: 4 },
      { label: 'Khối lượng riêng ρ (×100 kg/m³)', min: 5, max: 15, step: 1, def: 10 },
      { label: 'Gia tốc g (m/s²)', min: 8, max: 12, step: 1, def: 10 },
    ],
  },
  'wave-propagation': {
    label: 'Sóng cơ và truyền năng lượng',
    appHint: 'Biên độ quyết định độ lệch cực đại; tần số quyết định số dao động truyền qua mỗi giây.',
    sliders: [
      { label: 'Biên độ A (cm)', min: 1, max: 10, step: 1, def: 5 },
      { label: 'Tần số f (Hz)', min: 1, max: 10, step: 1, def: 4 },
      { label: 'Pha tại nguồn (°)', min: 0, max: 360, step: 15, def: 0 },
    ],
  },
  'thermal-process': {
    label: 'Nhiệt lượng và chuyển thể',
    appHint: 'Tính nhiệt lượng Q = mcΔT và theo dõi năng lượng cần cho quá trình đun nóng.',
    sliders: [
      { label: 'Khối lượng nước m (kg)', min: 1, max: 5, step: 1, def: 1 },
      { label: 'Độ tăng nhiệt ΔT (°C)', min: 5, max: 80, step: 5, def: 20 },
      { label: 'Nhiệt dung c (kJ/kg·°C)', min: 1, max: 5, step: 1, def: 4 },
    ],
  },
  'energy-transform': {
    label: 'Chuyển hóa và bảo toàn cơ năng',
    appHint: 'Theo dõi thế năng và động năng khi vật trượt; ma sát làm một phần cơ năng chuyển thành nhiệt.',
    sliders: [
      { label: 'Độ cao h (m)', min: 1, max: 10, step: 1, def: 5 },
      { label: 'Vị trí trên dốc (%)', min: 0, max: 100, step: 5, def: 50 },
      { label: 'Mức ma sát (%)', min: 0, max: 50, step: 5, def: 10 },
    ],
  },
  'momentum-collision': {
    label: 'Động lượng trong va chạm',
    appHint: 'So sánh động lượng trước và sau va chạm; tổng động lượng được bảo toàn trong hệ kín.',
    sliders: [
      { label: 'Khối lượng xe 1 (kg)', min: 1, max: 5, step: 1, def: 2 },
      { label: 'Vận tốc xe 1 (m/s)', min: -10, max: 10, step: 1, def: 5 },
      { label: 'Vận tốc xe 2 (m/s)', min: -10, max: 10, step: 1, def: -2 },
    ],
  },
  'probability-experiment': {
    label: 'Thí nghiệm xác suất',
    appHint: 'So sánh xác suất lí thuyết với tần suất thực nghiệm khi tăng số lần thử.',
    sliders: [
      { label: 'Xác suất biến cố (%)', min: 10, max: 90, step: 5, def: 50 },
      { label: 'Số lần thử (×10)', min: 1, max: 100, step: 1, def: 10 },
      { label: 'Mã lượt thử (đổi kết quả)', min: 1, max: 10, step: 1, def: 1 },
    ],
  },
  'spatial-geometry': {
    label: 'Hình học không gian 3D',
    appHint: 'Xoay góc nhìn để đọc tọa độ điểm và quan sát quan hệ đường thẳng – mặt phẳng.',
    sliders: [
      { label: 'Góc nhìn θ (°)', min: 0, max: 360, step: 10, def: 35 },
      { label: 'Độ cao điểm z', min: 1, max: 10, step: 1, def: 5 },
      { label: 'Góc mặt phẳng (°)', min: 0, max: 90, step: 5, def: 45 },
    ],
  },
  'inequality-plane': {
    label: 'Miền nghiệm bất phương trình',
    appHint: 'Đường thẳng biên chia mặt phẳng thành hai nửa; kiểm tra điểm thử để tô đúng miền nghiệm.',
    sliders: [
      { label: 'Hệ số a', min: -5, max: 5, step: 1, def: 2 },
      { label: 'Hệ số b', min: -5, max: 5, step: 1, def: 1 },
      { label: 'Hệ số c', min: -10, max: 10, step: 1, def: 4 },
    ],
  },
  'sequence-growth': {
    label: 'Dãy số và cấp số',
    appHint: 'So sánh cấp số cộng và cấp số nhân bằng bảng giá trị và đồ thị các số hạng.',
    sliders: [
      { label: 'Số hạng đầu a₁', min: 1, max: 10, step: 1, def: 2 },
      { label: 'Công sai d / công bội q', min: 1, max: 5, step: 1, def: 2 },
      { label: 'Loại dãy (0: cộng, 1: nhân)', min: 0, max: 1, step: 1, def: 0 },
    ],
  },
  'nuclear-model': {
    label: 'Cấu trúc và phản ứng hạt nhân',
    appHint: 'Thay đổi số proton và neutron để nhận diện đồng vị và quan sát kí hiệu hạt nhân.',
    sliders: [
      { label: 'Số proton Z', min: 1, max: 20, step: 1, def: 6 },
      { label: 'Số neutron N', min: 0, max: 30, step: 1, def: 6 },
    ],
  },
  'logic-truth': {
    label: 'Bảng chân trị của mệnh đề',
    appHint: 'Đổi giá trị hai mệnh đề để kiểm tra phép kéo theo và phép hội.',
    sliders: [
      { label: 'Mệnh đề P (0: sai, 1: đúng)', min: 0, max: 1, step: 1, def: 1 },
      { label: 'Mệnh đề Q (0: sai, 1: đúng)', min: 0, max: 1, step: 1, def: 0 },
      { label: 'Phép toán (0: ∧, 1: ⇒)', min: 0, max: 1, step: 1, def: 0 },
    ],
  },
  'set-venn': {
    label: 'Sơ đồ Ven và phép toán tập hợp',
    appHint: 'Quan sát phần giao và hợp của hai tập hợp qua sơ đồ Ven.',
    sliders: [
      { label: 'Phần tử thuộc A', min: 1, max: 8, step: 1, def: 5 },
      { label: 'Phần tử thuộc B', min: 1, max: 8, step: 1, def: 5 },
      { label: 'Phần tử chung', min: 0, max: 5, step: 1, def: 2 },
    ],
  },
  'coordinate-geometry': {
    label: 'Hình học tọa độ trong mặt phẳng',
    appHint: 'Thay đổi tâm và bán kính để liên hệ phương trình với hình tròn trên mặt phẳng tọa độ.',
    sliders: [
      { label: 'Hoành độ tâm a', min: -5, max: 5, step: 1, def: 1 },
      { label: 'Tung độ tâm b', min: -5, max: 5, step: 1, def: 2 },
      { label: 'Bán kính R', min: 1, max: 8, step: 1, def: 4 },
    ],
  },
  'triangle-trig': {
    label: 'Hệ thức lượng trong tam giác',
    appHint: 'Thay đổi hai góc và cạnh xen giữa để quan sát quan hệ giữa góc, cạnh và diện tích.',
    sliders: [
      { label: 'Góc A (°)', min: 25, max: 80, step: 5, def: 55 },
      { label: 'Góc B (°)', min: 25, max: 80, step: 5, def: 65 },
      { label: 'Hai cạnh kề a = b (cm)', min: 3, max: 12, step: 1, def: 7 },
    ],
  },
  'combinatorics': {
    label: 'Quy tắc đếm và tổ hợp',
    appHint: 'Liên hệ hệ số khai triển nhị thức với số cách chọn k phần tử từ n phần tử.',
    sliders: [
      { label: 'Số phần tử n', min: 2, max: 10, step: 1, def: 6 },
      { label: 'Số phần tử chọn k', min: 1, max: 6, step: 1, def: 3 },
      { label: 'Phép đếm (0: tổ hợp, 1: chỉnh hợp)', min: 0, max: 1, step: 1, def: 0 },
    ],
  },
  'reaction-pathway': {
    label: 'Sơ đồ chất tham gia – điều kiện – sản phẩm',
    appHint: 'Sơ đồ khái quát giúp phân tích vai trò chất phản ứng, điều kiện và sản phẩm; không thay thế phương trình hóa học cụ thể.',
    sliders: [
      { label: 'Giai đoạn (1–3)', min: 1, max: 3, step: 1, def: 2 },
      { label: 'Mức độ điều kiện (minh họa)', min: 1, max: 5, step: 1, def: 3 },
      { label: 'Tỉ lệ chất tham gia (minh họa)', min: 1, max: 5, step: 1, def: 2 },
    ],
  },
  'metal-lattice': {
    label: 'Mạng tinh thể kim loại và electron tự do',
    appHint: 'Các ion dương nằm trong mạng tinh thể; electron tự do góp phần giải thích tính dẫn điện của kim loại.',
    sliders: [
      { label: 'Mật độ ion (minh họa)', min: 2, max: 6, step: 1, def: 4 },
      { label: 'Electron tự do (minh họa)', min: 2, max: 8, step: 1, def: 5 },
      { label: 'Điện trường ngoài (minh họa)', min: 0, max: 5, step: 1, def: 2 },
    ],
  },
  'complex-ion': {
    label: 'Ion trung tâm và phối tử trong phức chất',
    appHint: 'Quan sát phối tử bao quanh ion kim loại trung tâm qua liên kết cho – nhận.',
    sliders: [
      { label: 'Số phối trí', min: 2, max: 6, step: 1, def: 4 },
      { label: 'Điện tích ion trung tâm', min: 1, max: 4, step: 1, def: 2 },
      { label: 'Loại phối tử (minh họa)', min: 1, max: 3, step: 1, def: 1 },
    ],
  },
};

function inequalityHalfPlane(a, b, c) {
  const bounds = [[-6, -5], [6, -5], [6, 5], [-6, 5]];
  const value = ([x, y]) => a * x + b * y - c;
  const points = [];
  for (let i = 0; i < bounds.length; i += 1) {
    const start = bounds[i];
    const end = bounds[(i + 1) % bounds.length];
    const startValue = value(start);
    const endValue = value(end);
    const startInside = startValue <= 0;
    const endInside = endValue <= 0;
    if (startInside) points.push(start);
    if (startInside !== endInside) {
      const ratio = startValue / (startValue - endValue);
      points.push([start[0] + ratio * (end[0] - start[0]), start[1] + ratio * (end[1] - start[1])]);
    }
  }
  return points.map(([x, y]) => `${160 + x * 20},${90 - y * 12}`).join(' ');
}

function defaultSimKeyForSubject(subject) {
  if (subject === 'ly') return 'pendulum-wave';
  if (subject === 'hoa') return 'chem-equilibrium';
  if (subject === 'van') return 'none';
  return 'trig-circle';
}

function profileForLesson(simKey, ragLesson) {
  const base = SIM_PROFILES[simKey] || SIM_PROFILES['trig-circle'];
  if (simKey !== 'kinematics-motion') return base;
  const title = ragLesson?.lessonTitle?.toLocaleLowerCase('vi') || '';
  if (title.includes('ném')) return base;
  if (title.includes('rơi tự do')) return {
    label: 'Rơi tự do',
    appHint: 'Điều chỉnh thời gian và gia tốc để quan sát quãng đường rơi trong mô hình bỏ qua sức cản không khí.',
    sliders: [
      { label: 'Thời gian t (s)', min: 1, max: 8, step: 1, def: 3 },
      { label: 'Vận tốc đầu v₀ (m/s)', min: 0, max: 10, step: 1, def: 0 },
      { label: 'Gia tốc g (m/s²)', min: 8, max: 12, step: 1, def: 10 },
    ],
  };
  return {
    label: 'Chuyển động thẳng: vị trí – vận tốc – thời gian',
    appHint: 'Đọc đồ thị chuyển động và xem gia tốc làm thay đổi vị trí theo thời gian như thế nào.',
    sliders: [
      { label: 'Thời gian t (s)', min: 1, max: 12, step: 1, def: 5 },
      { label: 'Vận tốc đầu v₀ (m/s)', min: 0, max: 30, step: 1, def: 8 },
      { label: 'Gia tốc a (m/s²)', min: -5, max: 5, step: 1, def: 1 },
    ],
  };
}

export function Simulation({ subject, ragLesson, externalPreset, onBumpMastery }) {
  const simMeta = ragLesson?.simulation;
  const simKey = simMeta ? simMeta.simKey : defaultSimKeyForSubject(subject);

  if (simMeta && simMeta.enabled === false) return null;
  if (!simKey || simKey === 'none') return null;

  const profile = profileForLesson(simKey, ragLesson);
  return <SimulationStage key={`${simKey}-${ragLesson?.id || ''}`} subject={subject} ragLesson={ragLesson} externalPreset={externalPreset} onBumpMastery={onBumpMastery} simMeta={simMeta} simKey={simKey} profile={profile} />;
}

function SimulationStage({ subject, ragLesson, externalPreset, onBumpMastery, simMeta, simKey, profile }) {
  const [values, setValues] = useState(() => profile.sliders.map((s) => s.def));
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setValues(profile.sliders.map((s) => s.def));
    setPlaying(false);
  }, [simKey, ragLesson?.id]);

  useEffect(() => {
    if (!externalPreset) return;
    setValues((prev) => [
      externalPreset.s1 ?? prev[0],
      externalPreset.s2 ?? prev[1],
      externalPreset.s3 ?? prev[2],
    ]);
  }, [externalPreset]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setValues((prev) => {
        const s0 = profile.sliders[0];
        const next = prev[0] + s0.step;
        return [next > s0.max ? s0.min : next, prev[1], prev[2]];
      });
    }, 120);
    return () => clearInterval(timer);
  }, [playing, profile]);

  const readout = useMemo(() => {
    const [v0, v1, v2] = values;
    switch (simKey) {
      case 'trig-circle': {
        const rad = (v0 * Math.PI) / 180;
        return `α = ${v0}° · sin(α) = ${Math.sin(rad).toFixed(2)} · cos(α) = ${Math.cos(rad).toFixed(2)}`;
      }
      case 'function-graph': {
        const a = (v0 * 0.2).toFixed(1);
        return `y = ${a}x² + ${v1}x + ${v2} · Tại x = 1: y = ${(v0 * 0.2 + v1 + v2).toFixed(1)}`;
      }
      case 'vector-2d': {
        const dAngle = Math.abs(v2 - v0);
        const lengthV = 5;
        const sum = Math.sqrt(v1 * v1 + lengthV * lengthV + 2 * v1 * lengthV * Math.cos((dAngle * Math.PI) / 180));
        return `|u| = ${v1}, |v| = ${lengthV}, góc giữa hai vectơ ${dAngle}° → |u + v| ≈ ${sum.toFixed(1)}.`;
      }
      case 'calculus-integral': {
        const x0 = v0 * 0.2;
        const slope = 2 * v2 * 0.3 * x0;
        return `Tại x₀ = ${x0.toFixed(1)}: độ dốc tiếp tuyến ≈ ${slope.toFixed(2)} · Chia n = ${v1} dải`;
      }
      case 'stats-chart':
        return `Trung bình μ = ${v0} · Độ lệch chuẩn σ = ${(v1 * 0.5).toFixed(1)} · Cỡ mẫu n = ${v2 * 10}`;
      case 'kinematics-motion': {
        const title = ragLesson?.lessonTitle?.toLocaleLowerCase('vi') || '';
        if (!title.includes('ném')) {
          const distance = v1*v0 + 0.5*v2*v0*v0;
          const speed = v1 + v2*v0;
          return `${title.includes('rơi tự do') ? 'Độ cao/quãng đường rơi' : 'Độ dịch chuyển'} ≈ ${distance.toFixed(1)} m · vận tốc tại t = ${v0} s: ${speed.toFixed(1)} m/s (mô hình gia tốc không đổi).`;
        }
        const rad = (v1 * Math.PI) / 180;
        const range = (v0 * v0 * Math.sin(2 * rad)) / v2;
        const hMax = (v0 * v0 * Math.sin(rad) ** 2) / (2 * v2);
        return `Tầm bay xa L ≈ ${range.toFixed(1)} m · Độ cao cực đại H ≈ ${hMax.toFixed(1)} m`;
      }
      case 'newton-forces': {
        const mu = v2 * 0.05;
        const rad = (v0 * Math.PI) / 180;
        const fms = mu * 50 * Math.cos(rad);
        const fNet = v1 - 50 * Math.sin(rad) - fms;
        return `Ma sát Fms ≈ ${fms.toFixed(1)} N · Hợp lực kéo ≈ ${fNet.toFixed(1)} N (vật 5 kg)`;
      }
      case 'pendulum-wave': {
        const x = v1 * Math.cos((v0 * Math.PI) / 180);
        return `Li độ x = ${x.toFixed(2)} cm · Chu kì T = ${(1 / v2).toFixed(2)} s · Biên độ ${v1} cm`;
      }
      case 'circuit-ohm': {
        const i = v0 / v1;
        const p = v0 * i;
        const kwh = (p * v2) / 1000;
        return `Dòng điện I = ${i.toFixed(2)} A · Công suất P = ${p.toFixed(1)} W · Điện năng ≈ ${kwh.toFixed(2)} kWh`;
      }
      case 'thermo-gas': {
        const p = (v2 * 0.082 * v0) / v1;
        return `Áp suất khí p ≈ ${p.toFixed(2)} atm (T = ${v0} K, V = ${v1} L)`;
      }
      case 'nuclear-decay': {
        const rem = v1 * Math.pow(0.5, v0);
        return `Sau ${v0} chu kì (${v0 * v2} năm): còn lại ${rem.toFixed(2)}% số hạt nhân ban đầu`;
      }
      case 'atom-orbitals': {
        const electronCount = Math.max(1, Math.min(18, v0 - v2));
        const shellCounts = [Math.min(electronCount, 2), Math.min(Math.max(0, electronCount - 2), 8), Math.min(Math.max(0, electronCount - 10), 8)].filter((count) => count > 0);
        return `Z = ${v0} · phân bố e⁻ theo lớp: ${shellCounts.join('–')} · ${v2 === 0 ? 'nguyên tử trung hòa' : `ion ${v2 > 0 ? '+' : '−'}${Math.abs(v2)}`}.`;
      }
      case 'chem-equilibrium': {
        const no2Ratio = Math.min(90, Math.max(15, 25 + v0 * 0.6 - v1 * 8));
        return `Tỉ lệ NO₂ (nâu đỏ) ≈ ${no2Ratio.toFixed(0)}% · Tăng áp suất đẩy cân bằng sang N₂O₄ không màu`;
      }
      case 'ph-titration': {
        const env = v0 < 6 ? 'Môi trường Acid (quỳ hóa đỏ)' : v0 > 8 ? 'Môi trường Base (quỳ hóa xanh)' : 'Trung tính (an toàn)';
        return `pH = ${v0} → ${env}`;
      }
      case 'redox-battery': {
        const eMap = { 1: 'Zn/Cu (E° = 1,10 V)', 2: 'Fe/Cu (E° = 0,78 V)', 3: 'Mg/Cu (E° = 2,71 V)' };
        return `Pin ${eMap[v0]} · Nồng độ ${(v1 * 0.2).toFixed(1)} M`;
      }
      case 'organic-structure': {
        const groups = { 1: '−OH (alcohol)', 2: '−COOH (carboxylic acid)', 3: '−CHO (aldehyde)', 4: '−COO− (ester)' };
        return `Khung ${v0} carbon · ${v1} nhánh · nhóm chức ${groups[v2] || groups[1]}. Sơ đồ khung chỉ minh họa cấu tạo, không phải mô hình phân tử 3D.`;
      }
      case 'chemical-bonding': return v0 === 1 ? 'Na nhường 1 e⁻ cho Cl → hình thành ion Na⁺ và Cl⁻.' : v0 === 2 ? 'Hai nguyên tử dùng chung một cặp electron trong liên kết cộng hóa trị.' : `Liên kết cộng hóa trị phân cực · độ lệch mật độ electron mô hình: ${v1}%.`;
      case 'periodic-trends': return `Nguyên tố minh họa Z = ${v0} · ${v1 === 1 ? 'chu kì 1' : v1 === 2 ? 'chu kì 2' : 'chu kì 3'} · Bán kính và lực hút hạt nhân biến thiên tuần hoàn.`;
      case 'reaction-energy': return `ΔH = ${v1} kJ/mol · Eₐ = ${v2} kJ/mol · ${v1 < 0 ? 'Phản ứng tỏa nhiệt' : v1 > 0 ? 'Phản ứng thu nhiệt' : 'Năng lượng đầu và cuối bằng nhau'}.`;
      case 'reaction-rate': return `Nhiệt độ ${v0}°C · nồng độ ${v1} đơn vị · ${v2 ? 'có' : 'không có'} xúc tác → số va chạm hiệu quả thay đổi.`;
      case 'gas-equilibrium': return `Hệ kín A ⇌ B · ban đầu ${v2}% A · cân bằng động: tốc độ thuận bằng tốc độ nghịch.`;
      case 'electric-field': return `q₁ = ${v0} μC, q₂ = ${v1} μC · r = ${v2} cm · ${Math.sign(v0) === Math.sign(v1) ? 'hai điện tích cùng dấu đẩy nhau' : 'hai điện tích trái dấu hút nhau'}.`;
      case 'magnetic-field': return `I = ${v0} A · ${v1 * 10} vòng dây · từ thông biến thiên theo góc ${v2}°.`;
      case 'wave-propagation': return `Biên độ A = ${v0} cm · f = ${v1} Hz · nguồn lệch pha ${v2}°.`;
      case 'thermal-process': return `Q = mcΔT = ${v0} × ${v2} × ${v1} = ${(v0 * v2 * v1).toFixed(0)} kJ (mô hình nhiệt dung riêng không đổi).`;
      case 'energy-transform': return `Vật ở độ cao ${v0} m · vị trí ${v1}% dốc · phần cơ năng hao hụt do ma sát: ${v2}%.`;
      case 'momentum-collision': return `p₁ = ${v0 * v1} kg·m/s · v₂ = ${v2} m/s · quan sát tổng động lượng của hệ trước/sau va chạm.`;
      case 'probability-experiment': return `P(A) lí thuyết = ${v0}% · số lần thử ${v1 * 10} · tần suất thực nghiệm sẽ dao động quanh xác suất khi số lần thử tăng.`;
      case 'spatial-geometry': return `Điểm minh họa có độ cao z = ${v1} · góc nhìn ${v0}° · góc mặt phẳng ${v2}°.`;
      case 'inequality-plane': return `${v0}x + ${v1}y ≤ ${v2} · đường biên chia mặt phẳng thành hai nửa; miền nghiệm được tô theo điểm thử.`;
      case 'sequence-growth': return v2 === 0 ? `Cấp số cộng: aₙ = ${v0} + (n−1)·${v1}.` : `Cấp số nhân: aₙ = ${v0}·${v1}ⁿ⁻¹.`;
      case 'nuclear-model': return `Hạt nhân có Z = ${v0} proton, N = ${v1} neutron · số khối A = ${v0 + v1}.`;
      case 'circular-motion': return `aₕₜ = ω²r = ${(v1*v1*v0).toFixed(1)} m/s² · Fₕₜ = mω²r = ${(v2*v1*v1*v0).toFixed(1)} N.`;
      case 'spring-motion': return `Fₑₗ = kx = ${(v0*v1/100).toFixed(1)} N · năng lượng đàn hồi W = ½kx² = ${(0.5*v0*(v1/100)**2).toFixed(2)} J.`;
      case 'fluid-pressure': return `p = ρgh = ${(v1*100*v2*v0/1000).toFixed(1)} kPa (áp suất dư, lấy ρ = ${v1*100} kg/m³).`;
      case 'logic-truth': return `${v0 ? 'P đúng' : 'P sai'} · ${v1 ? 'Q đúng' : 'Q sai'} · ${v2 ? 'P ⇒ Q' : 'P ∧ Q'}: ${v2 ? (!v0 || !!v1 ? 'đúng' : 'sai') : (v0 && v1 ? 'đúng' : 'sai')}.`;
      case 'set-venn': return `|A| = ${v0} · |B| = ${v1} · |A ∩ B| = ${Math.min(v2,v0,v1)} · |A ∪ B| = ${v0+v1-Math.min(v2,v0,v1)}.`;
      case 'coordinate-geometry': return `Tâm I(${v0}; ${v1}) · bán kính R = ${v2} · phương trình (x − ${v0})² + (y − ${v1})² = ${v2*v2}.`;
      case 'triangle-trig': {
        const cAngle = Math.max(180 - v0 - v1, 5);
        const cSide = Math.sqrt(v2*v2 + v2*v2 - 2*v2*v2*Math.cos(cAngle*Math.PI/180));
        const area = 0.5*v2*v2*Math.sin(cAngle*Math.PI/180);
        return `Góc C = ${cAngle}° · cạnh đối diện C ≈ ${cSide.toFixed(1)} cm · diện tích ≈ ${area.toFixed(1)} cm² (định lí cos và công thức diện tích).`;
      }
      case 'combinatorics': {
        const fact = (n) => { let f=1; for(let i=2;i<=n;i++) f*=i; return f; };
        const k = Math.min(v1,v0);
        const coefficient = fact(v0)/(fact(k)*fact(v0-k));
        if (/nhị thức/i.test(ragLesson?.lessonTitle || '')) return `Trong (a + b)^${v0}, hệ số của a^${v0-k}b^${k} là C(${v0}, ${k}) = ${coefficient}.`;
        return v2 ? `Chỉnh hợp A(${v0}, ${k}) = ${fact(v0)/fact(v0-k)} cách (có xét thứ tự).` : `Tổ hợp C(${v0}, ${k}) = ${coefficient} cách (không xét thứ tự).`;
      }
      case 'reaction-pathway': return `Bước ${v0}/3 của sơ đồ phản ứng · điều kiện và tỉ lệ đang ở mức minh họa ${v1}/${v2}; cần dùng phương trình cụ thể trong bài để tính định lượng.`;
      case 'metal-lattice': return `Mạng ion dương ${v0}×${v0} (minh họa) · electron tự do ${v1} · điện trường ngoài ${v2}. Mô hình giải thích định tính tính dẫn điện.`;
      case 'complex-ion': return `Ion kim loại trung tâm M${v1}+ · số phối trí ${v0} · phối tử L cho cặp electron tạo liên kết cho – nhận.`;
      default:
        return '';
    }
  }, [simKey, values, ragLesson?.lessonTitle]);

  const renderSvg = () => {
    const [v0, v1, v2] = values;

    if (['chemical-bonding','periodic-trends','reaction-energy','reaction-rate','gas-equilibrium','electric-field','magnetic-field','wave-propagation','thermal-process','energy-transform','momentum-collision','probability-experiment','spatial-geometry','inequality-plane','sequence-growth','nuclear-model','logic-truth','set-venn','coordinate-geometry','triangle-trig','combinatorics','reaction-pathway','metal-lattice','complex-ion','circular-motion','spring-motion','fluid-pressure'].includes(simKey)) {
      const frame = (children) => <svg viewBox="0 0 320 180" role="img" aria-label={profile.label} className="w-full h-48 rounded-md bg-surface border border-outline">{children}</svg>;
      const axes = <><line x1="30" y1="148" x2="292" y2="148" stroke="currentColor" strokeOpacity=".25"/><line x1="42" y1="160" x2="42" y2="20" stroke="currentColor" strokeOpacity=".25"/></>;
      if (simKey === 'chemical-bonding') return frame(<><circle cx="82" cy="90" r="31" fill="#f59e0b" fillOpacity=".16" stroke="#d97706" strokeWidth="2"/><circle cx="238" cy="90" r="31" fill="#6366f1" fillOpacity=".16" stroke="#6366f1" strokeWidth="2"/><text x="82" y="95" textAnchor="middle" fill="currentColor" fontSize="14">{v0===1?'Na':v0===2?'H':'δ⁺'}</text><text x="238" y="95" textAnchor="middle" fill="currentColor" fontSize="14">{v0===1?'Cl':v0===2?'H':'δ⁻'}</text>{v0===1?<><path d="M120 90h78" stroke="#10b981" strokeWidth="3" strokeDasharray="5 5"/><circle cx="158" cy="90" r="9" fill="#10b981"/><text x="158" y="67" textAnchor="middle" fill="currentColor" fontSize="11">e⁻</text></>:<><line x1="117" y1="90" x2="203" y2="90" stroke="#10b981" strokeWidth="2"/><circle cx="153" cy="90" r="5" fill="#10b981"/><circle cx="167" cy="90" r="5" fill="#10b981"/><text x="160" y="67" textAnchor="middle" fill="currentColor" fontSize="11">cặp e⁻ chung</text></>}</>);
      if (simKey === 'periodic-trends') return frame(<>{[0,1,2,3,4,5].map((i)=><g key={i}><rect x={43+i*38} y="78" width="30" height="43" rx="5" fill={i===v0%6?'#6366f1':'#6366f1'} fillOpacity={i===v0%6?'.7':'.15'} stroke="#6366f1"/><text x={58+i*38} y="105" textAnchor="middle" fill="currentColor" fontSize="10">{i+11}</text></g>)}<path d="M48 54h205" stroke="#10b981" strokeWidth="2" markerEnd="url(#trendArrow)"/><text x="150" y="42" textAnchor="middle" fill="currentColor" fontSize="11">Bán kính nguyên tử giảm →</text><defs><marker id="trendArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 0 6 8 3z" fill="#10b981"/></marker></defs></>);
      if (simKey === 'reaction-energy') { const y0=100, y1=100-(v1/2), peak=Math.max(28,Math.min(65,y0-v2)); return frame(<>{axes}<path d={`M45 ${y0} Q115 ${peak} 170 ${peak} T285 ${y1}`} fill="none" stroke="#6366f1" strokeWidth="3"/><line x1="58" y1={y0} x2="58" y2="148" stroke="#94a3b8" strokeDasharray="4 4"/><line x1="275" y1={y1} x2="275" y2="148" stroke="#94a3b8" strokeDasharray="4 4"/><text x="67" y={y0+18} fill="currentColor" fontSize="10">Chất phản ứng</text><text x="215" y={y1+18} fill="currentColor" fontSize="10">Sản phẩm</text><text x="155" y="25" textAnchor="middle" fill="currentColor" fontSize="12">Tiến trình phản ứng</text></>); }
      if (simKey === 'reaction-rate') return frame(<>{Array.from({length:Math.min(18,5+v1*2)},(_,i)=><circle key={i} cx={55+(i*47)%210} cy={45+(i*31)%88} r="6" fill={i%2?'#6366f1':'#10b981'} opacity=".8"/>)}<path d="M55 145h210" stroke="#94a3b8" strokeWidth="2"/><text x="160" y="166" textAnchor="middle" fill="currentColor" fontSize="11">{v2?'Xúc tác làm giảm năng lượng hoạt hóa':'Va chạm giữa các tiểu phân'}</text></>);
      if (simKey === 'gas-equilibrium') return frame(<><rect x="35" y="35" width="250" height="105" rx="12" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="2"/>{Array.from({length:10},(_,i)=><circle key={i} cx={58+(i*53)%205} cy={58+(i*37)%65} r="8" fill={i<Math.round(v2/10)?'#6366f1':'#10b981'} opacity=".8"/>)}<text x="160" y="164" textAnchor="middle" fill="currentColor" fontSize="12">A ⇌ B · cân bằng động</text></>);
      if (simKey === 'electric-field') return frame(<><circle cx="100" cy="90" r="18" fill={v0<0?'#f97316':'#6366f1'}/><circle cx="230" cy="90" r="18" fill={v1<0?'#f97316':'#6366f1'}/><text x="100" y="95" textAnchor="middle" fill="white" fontSize="12">{v0<0?'−':'+'}</text><text x="230" y="95" textAnchor="middle" fill="white" fontSize="12">{v1<0?'−':'+'}</text>{[-1,0,1].map((n)=><path key={n} d={`M118 ${80+n*18} Q165 ${45+n*22} 212 ${80+n*18}`} fill="none" stroke="#10b981" strokeWidth="1.7" strokeDasharray="4 3"/>)}<text x="160" y="158" textAnchor="middle" fill="currentColor" fontSize="11">Đường sức và tương tác điện tích</text></>);
      if (simKey === 'magnetic-field') return frame(<><path d="M80 55v68m160-68v68M80 55q80-55 160 0M80 123q80 55 160 0" fill="none" stroke="#6366f1" strokeWidth="3"/><rect x="139" y="72" width="42" height="34" rx="4" fill="#10b981" fillOpacity=".22" stroke="#10b981" strokeWidth="2" transform={`rotate(${v2} 160 90)`}/><path d="M45 90h26m178 0h26" stroke="#f59e0b" strokeWidth="3"/><text x="160" y="165" textAnchor="middle" fill="currentColor" fontSize="11">Cuộn dây trong từ trường · I = {v0} A</text></>);
      if (simKey === 'wave-propagation') { const speed=10; const wavelength=speed/v1; const pts=Array.from({length:61},(_,i)=>{const x=20+i*(280/60);const distance=(i/60)*10;return `${x},${90-Math.sin((2*Math.PI*distance/wavelength)+(v2*Math.PI/180))*v0*5}`;}).join(' '); return frame(<>{axes}<polyline points={pts} fill="none" stroke="#0ea5e9" strokeWidth="3"/><circle cx="160" cy="90" r="6" fill="#f59e0b"/><text x="160" y="25" textAnchor="middle" fill="currentColor" fontSize="12">Sóng truyền · λ = v/f = {wavelength.toFixed(1)} m</text></>); }
      if (simKey === 'thermal-process') return frame(<><path d="M110 35v76a35 35 0 1 0 40 0V35a20 20 0 0 0-40 0z" fill="#ef4444" fillOpacity=".12" stroke="#ef4444" strokeWidth="3"/><rect x="122" y={80-Math.min(40,v1/2)} width="16" height={40+Math.min(40,v1/2)} rx="8" fill="#f97316"/><circle cx="130" cy="129" r="14" fill="#f97316"/><text x="204" y="72" fill="currentColor" fontSize="12">Q = mcΔT</text><text x="204" y="96" fill="currentColor" fontSize="11">{v0} kg nước</text><text x="204" y="116" fill="currentColor" fontSize="11">ΔT = {v1}°C</text></>);
      if (simKey === 'energy-transform') return frame(<><path d="M35 135 160 35l125 100" fill="none" stroke="#64748b" strokeWidth="3"/><circle cx={45+v1*2.1} cy={126-v1*1.75} r="12" fill="#f59e0b" stroke="#b45309" strokeWidth="2"/><rect x="50" y="151" width="90" height="12" rx="4" fill="#6366f1"/><rect x="50" y="151" width={90*(1-v2/100)} height="12" rx="4" fill="#10b981"/><text x="160" y="24" textAnchor="middle" fill="currentColor" fontSize="11">Thế năng ↔ động năng</text><text x="180" y="160" fill="currentColor" fontSize="10">cơ năng còn lại</text></>);
      if (simKey === 'momentum-collision') return frame(<><line x1="25" y1="132" x2="295" y2="132" stroke="currentColor" strokeOpacity=".3" strokeWidth="2"/><rect x="55" y="88" width="55" height="38" rx="8" fill="#6366f1"/><rect x="205" y="88" width="55" height="38" rx="8" fill="#10b981"/><circle cx="67" cy="130" r="7" fill="#64748b"/><circle cx="98" cy="130" r="7" fill="#64748b"/><circle cx="217" cy="130" r="7" fill="#64748b"/><circle cx="248" cy="130" r="7" fill="#64748b"/><path d={`M${v1<0?110:65} 72h${v1<0?35:-35}`} stroke="#f97316" strokeWidth="3"/><text x="160" y="35" textAnchor="middle" fill="currentColor" fontSize="12">Va chạm · bảo toàn động lượng</text><text x="82" y="111" textAnchor="middle" fill="white" fontSize="11">m₁={v0}</text><text x="232" y="111" textAnchor="middle" fill="white" fontSize="11">v₂={v2}</text></>);
      if (simKey === 'probability-experiment') { const bars=[35,60,83,102,119,130,135,130,119,102,83,60,35]; return frame(<>{bars.map((h,i)=><rect key={i} x={38+i*19} y={148-h} width="12" height={h} rx="3" fill={i===6?'#10b981':'#6366f1'} opacity=".75"/>)}<line x1="30" y1="148" x2="290" y2="148" stroke="currentColor" strokeOpacity=".25"/><text x="160" y="25" textAnchor="middle" fill="currentColor" fontSize="12">Tần suất tiến gần xác suất lí thuyết</text><text x="160" y="168" textAnchor="middle" fill="currentColor" fontSize="10">P(A) = {v0}% · {v1*10} lần thử</text></>); }
      if (simKey === 'spatial-geometry') { const depth=10+Math.sin(v2*Math.PI/180)*22; const top=120-depth; return frame(<><g transform={`rotate(${v0} 145 88)`}><path d={`M85 120 155 120 205 ${top} 135 ${top}zM85 120V55l50 ${top-55}v${120-top}m70 ${top-120}V55l-50 ${top-55}`} fill="#6366f1" fillOpacity=".12" stroke="#6366f1" strokeWidth="2.5"/><path d={`M85 55l70 0 50 ${top-55} -70 0`} fill="none" stroke="#10b981" strokeWidth="2"/><circle cx="135" cy={top} r="4" fill="#f59e0b"/><line x1="135" y1={top} x2="135" y2={top-v1*4} stroke="#f59e0b" strokeWidth="2"/><text x="140" y={top-v1*4-4} fill="currentColor" fontSize="9">z={v1}</text></g><text x="160" y="157" textAnchor="middle" fill="currentColor" fontSize="11">Khối hộp · xoay {v0}° · góc mặt phẳng {v2}°</text></>); }
      if (simKey === 'inequality-plane') {
        const intersections = [];
        const addPoint = (x, y) => { if (Number.isFinite(x) && Number.isFinite(y) && x >= -6.01 && x <= 6.01 && y >= -5.01 && y <= 5.01 && !intersections.some(([px, py]) => Math.abs(px-x)<.01 && Math.abs(py-y)<.01)) intersections.push([x,y]); };
        if (Math.abs(v1) > .001) { addPoint(-6, (v2 + 6*v0)/v1); addPoint(6, (v2 - 6*v0)/v1); }
        if (Math.abs(v0) > .001) { addPoint((v2 + 5*v1)/v0, -5); addPoint((v2 - 5*v1)/v0, 5); }
        const boundary = intersections.slice(0,2).map(([x,y])=>`${160+x*20},${90-y*12}`).join(' ');
        const region = inequalityHalfPlane(v0,v1,v2);
        return frame(<>{region && <polygon points={region} fill="#6366f1" fillOpacity=".18"/>}<line x1="40" y1="90" x2="280" y2="90" stroke="currentColor" strokeOpacity=".3"/><line x1="160" y1="30" x2="160" y2="150" stroke="currentColor" strokeOpacity=".3"/>{boundary && <polyline points={boundary} fill="none" stroke="#6366f1" strokeWidth="3"/>}<circle cx="160" cy="90" r="5" fill={v2>=0?'#10b981':'#f97316'}/><text x="168" y="85" fill="currentColor" fontSize="9">O(0,0)</text><text x="160" y="168" textAnchor="middle" fill="currentColor" fontSize="10">Miền ax + by ≤ c</text></>);
      }
      if (simKey === 'sequence-growth') { const vals=Array.from({length:8},(_,i)=>v2===0?v0+i*v1:v0*Math.pow(v1,i)); const max=Math.max(...vals,1); return frame(<>{vals.map((val,i)=><g key={i}><rect x={38+i*32} y={145-Math.min(105,val/max*105)} width="20" height={Math.min(105,val/max*105)} rx="3" fill={v2===0?'#10b981':'#6366f1'} opacity=".8"/><text x={48+i*32} y="160" textAnchor="middle" fill="currentColor" fontSize="9">{i+1}</text></g>)}<line x1="25" y1="145" x2="295" y2="145" stroke="currentColor" strokeOpacity=".25"/><text x="160" y="22" textAnchor="middle" fill="currentColor" fontSize="11">{v2===0?'Cấp số cộng':'Cấp số nhân'} · các số hạng</text></>); }
      if (simKey === 'nuclear-model') return frame(<><circle cx="160" cy="90" r="48" fill="#6366f1" fillOpacity=".08" stroke="#6366f1" strokeDasharray="4 4"/><circle cx="145" cy="78" r="12" fill="#ef4444"/><circle cx="171" cy="77" r="12" fill="#ef4444"/><circle cx="147" cy="103" r="12" fill="#f59e0b"/><circle cx="172" cy="104" r="12" fill="#f59e0b"/><text x="160" y="158" textAnchor="middle" fill="currentColor" fontSize="11">Hạt nhân: Z = {v0} proton · N = {v1} neutron</text></>);
      if (simKey === 'logic-truth') return frame(<><rect x="38" y="38" width="244" height="104" rx="10" fill="#6366f1" fillOpacity=".08" stroke="#6366f1"/><text x="160" y="66" textAnchor="middle" fill="currentColor" fontSize="12">{v2 ? 'P ⇒ Q' : 'P ∧ Q'}</text><text x="160" y="99" textAnchor="middle" fill={v2 ? (!v0||!!v1?'#059669':'#dc2626') : (v0&&v1?'#059669':'#dc2626')} fontSize="24" fontWeight="700">{v2 ? (!v0||!!v1?'ĐÚNG':'SAI') : (v0&&v1?'ĐÚNG':'SAI')}</text><text x="160" y="125" textAnchor="middle" fill="currentColor" fontSize="12">P = {v0?'Đ':'S'} · Q = {v1?'Đ':'S'}</text></>);
      if (simKey === 'set-venn') return frame(<><circle cx="128" cy="90" r="52" fill="#6366f1" fillOpacity=".15" stroke="#6366f1" strokeWidth="2.5"/><circle cx="192" cy="90" r="52" fill="#10b981" fillOpacity=".15" stroke="#10b981" strokeWidth="2.5"/><text x="102" y="95" textAnchor="middle" fill="currentColor" fontSize="15">A</text><text x="218" y="95" textAnchor="middle" fill="currentColor" fontSize="15">B</text><text x="160" y="95" textAnchor="middle" fill="currentColor" fontSize="11">A∩B</text><text x="160" y="163" textAnchor="middle" fill="currentColor" fontSize="11">Phần chung: {Math.min(v2,v0,v1)} phần tử</text></>);
      if (simKey === 'coordinate-geometry') {
        const title = ragLesson?.lessonTitle?.toLocaleLowerCase('vi') || '';
        const axes = <><line x1="35" y1="90" x2="285" y2="90" stroke="currentColor" strokeOpacity=".3"/><line x1="160" y1="25" x2="160" y2="155" stroke="currentColor" strokeOpacity=".3"/></>;
        if (title.includes('đường thẳng')) return frame(<>{axes}<path d={`M45 ${Math.max(30,Math.min(150,90-(v2-v0*(-5))/((v1||1)*.5)))} L275 ${Math.max(30,Math.min(150,90-(v2-v0*5)/((v1||1)*.5)) )}`} fill="none" stroke="#6366f1" strokeWidth="3"/><text x="160" y="166" textAnchor="middle" fill="currentColor" fontSize="11">Đường thẳng trên mặt phẳng tọa độ</text></>);
        if (title.includes('conic')) return frame(<>{axes}<path d="M55 90 Q160 15 265 90 Q160 165 55 90" fill="#6366f1" fillOpacity=".08" stroke="#6366f1" strokeWidth="2.5"/><path d="M75 135 Q160 15 245 135" fill="none" stroke="#10b981" strokeWidth="2"/><text x="160" y="166" textAnchor="middle" fill="currentColor" fontSize="11">Elip và parabol · các đường conic</text></>);
        return frame(<>{axes}<circle cx={160+v0*13} cy={90-v1*10} r={v2*9} fill="#6366f1" fillOpacity=".12" stroke="#6366f1" strokeWidth="2.5"/><circle cx={160+v0*13} cy={90-v1*10} r="4" fill="#f59e0b"/><text x="160" y="165" textAnchor="middle" fill="currentColor" fontSize="11">Đường tròn tâm I({v0}; {v1}), R={v2}</text></>);
      }
      if (simKey === 'triangle-trig') return frame(<><path d="M65 135 250 135 160 35z" fill="#6366f1" fillOpacity=".12" stroke="#6366f1" strokeWidth="3"/><path d="M65 135h35v-20" fill="none" stroke="#10b981" strokeWidth="2"/><text x="56" y="151" fill="currentColor" fontSize="11">A={v0}°</text><text x="250" y="151" fill="currentColor" fontSize="11">B={v1}°</text><text x="160" y="28" textAnchor="middle" fill="currentColor" fontSize="11">C = {Math.max(180-v0-v1,5)}°</text><text x="158" y="126" textAnchor="middle" fill="#059669" fontSize="11">c = {v2} cm</text></>);
      if (simKey === 'combinatorics') { const n=Math.min(v0,8), k=Math.min(v1,n), fact=(x)=>{let f=1;for(let j=2;j<=x;j++)f*=j;return f;};const count=fact(n)/(fact(k)*fact(n-k)); const isBinomial=/nhị thức/i.test(ragLesson?.lessonTitle||''); return frame(<><rect x="38" y="35" width="244" height="100" rx="12" fill="#6366f1" fillOpacity=".08" stroke="#6366f1"/><text x="160" y="66" textAnchor="middle" fill="currentColor" fontSize="14">{isBinomial?'Hệ số trong khai triển nhị thức':v2?'Có xét thứ tự · chỉnh hợp':'Không xét thứ tự · tổ hợp'}</text><text x="160" y="104" textAnchor="middle" fill="#6366f1" fontSize="24" fontWeight="700">{isBinomial?`C(${n}, ${k}) = ${count}`:`${v2?count*fact(n-k):count} cách`}</text><text x="160" y="158" textAnchor="middle" fill="currentColor" fontSize="11">{isBinomial?`(a + b)^${n} · số mũ b = ${k}`:`Từ ${n} phần tử, chọn ${k}`}</text></>); }
      if (simKey === 'reaction-pathway') return frame(<><path d="M45 90h230" stroke="#94a3b8" strokeWidth="3" markerEnd="url(#reactionArrow)"/><defs><marker id="reactionArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 0 6 8 3z" fill="#64748b"/></marker></defs>{['Chất đầu','Điều kiện','Sản phẩm'].map((label,i)=><g key={label}><rect x={24+i*100} y={55} width="80" height="68" rx="12" fill={i===v0-1?'#10b981':'#6366f1'} fillOpacity={i===v0-1?'.22':'.1'} stroke={i===v0-1?'#059669':'#6366f1'} strokeWidth="2"/><text x={64+i*100} y="94" textAnchor="middle" fill="currentColor" fontSize="10">{label}</text></g>)}<text x="160" y="155" textAnchor="middle" fill="currentColor" fontSize="10">Sơ đồ khái quát · không phải phương trình cụ thể</text></>);
      if (simKey === 'metal-lattice') return frame(<>{Array.from({length:v0},(_,row)=>Array.from({length:v0},(_,col)=>{const x=160+(col-(v0-1)/2)*(190/v0),y=88+(row-(v0-1)/2)*(68/v0);return <g key={`${row}-${col}`}><circle cx={x} cy={y} r="9" fill="#6366f1" fillOpacity=".18" stroke="#6366f1"/><text x={x} y={y+3} textAnchor="middle" fill="currentColor" fontSize="7">M⁺</text></g>}))}{Array.from({length:v1},(_,i)=><circle key={`e${i}`} cx={58+(i*47)%205} cy={58+(i*29)%65} r="3.5" fill="#10b981"/>)}<path d={`M50 ${155-v2*4}h215`} stroke="#f59e0b" strokeWidth="2" strokeDasharray="7 5"/><text x="160" y="165" textAnchor="middle" fill="currentColor" fontSize="10">Ion dương trong mạng · electron tự do chuyển động</text></>);
      if (simKey === 'complex-ion') { const n=v0; const ligands=Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n-Math.PI/2;return {x:160+Math.cos(a)*65,y:85+Math.sin(a)*48};});return frame(<>{ligands.map((p,i)=><g key={i}><line x1="160" y1="85" x2={p.x} y2={p.y} stroke="#10b981" strokeWidth="2"/><circle cx={p.x} cy={p.y} r="16" fill="#10b981" fillOpacity=".15" stroke="#10b981"/><text x={p.x} y={p.y+4} textAnchor="middle" fill="currentColor" fontSize="10">L</text></g>)}<circle cx="160" cy="85" r="24" fill="#6366f1" fillOpacity=".22" stroke="#6366f1" strokeWidth="2"/><text x="160" y="90" textAnchor="middle" fill="currentColor" fontSize="12">M{v1}+</text><text x="160" y="164" textAnchor="middle" fill="currentColor" fontSize="10">{n} phối tử cho cặp electron</text></>);}
      if (simKey === 'circular-motion') return frame(<><circle cx="150" cy="88" r={Math.min(55,v0*7)} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeDasharray="5 4"/><circle cx="150" cy="88" r="5" fill="currentColor"/><circle cx={150+Math.min(55,v0*7)} cy="88" r="9" fill="#f59e0b"/><path d={`M${150+Math.min(55,v0*7)} 88H150`} stroke="#10b981" strokeWidth="3" markerEnd="url(#centerArrow)"/><defs><marker id="centerArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 0 6 8 3z" fill="#10b981"/></marker></defs><text x="160" y="160" textAnchor="middle" fill="currentColor" fontSize="11">r = {v0} m · ω = {v1} rad/s · F hướng vào tâm</text></>);
      if (simKey === 'spring-motion') {const length=110-v1*6;const coils=Array.from({length:10},(_,i)=>`${28+i*length/10},${i%2?75:105}`).join(' ');const blockX=28+length;return frame(<><line x1="24" y1="58" x2="24" y2="123" stroke="currentColor" strokeWidth="4"/><polyline points={`24,90 ${coils} ${blockX},90`} fill="none" stroke="#6366f1" strokeWidth="3"/><rect x={blockX} y="68" width="42" height="44" rx="7" fill="#f59e0b" fillOpacity=".2" stroke="#f59e0b" strokeWidth="2"/><text x={blockX+21} y="95" textAnchor="middle" fill="currentColor" fontSize="11">m</text><path d={`M${blockX+48} 90h35m0 0-8-7m8 7-8 7`} stroke="#10b981" strokeWidth="2.5"/><text x="225" y="83" fill="currentColor" fontSize="11">Fₑₗ = kx</text><text x="225" y="103" fill="currentColor" fontSize="10">x = {v1} cm</text></>);}
      if (simKey === 'fluid-pressure') return frame(<><rect x="78" y="24" width="140" height="125" rx="8" fill="#0ea5e9" fillOpacity=".12" stroke="#0ea5e9" strokeWidth="2"/><rect x="81" y="35" width="134" height="111" fill="#0ea5e9" fillOpacity=".15"/><line x1="81" y1={Math.max(38,145-v0*10)} x2="215" y2={Math.max(38,145-v0*10)} stroke="#f97316" strokeWidth="2.5" strokeDasharray="5 3"/><circle cx="150" cy={Math.max(40,145-v0*10)} r="6" fill="#f97316"/><path d={`M235 ${Math.max(40,145-v0*10)}v${Math.min(70,v0*8)}m0 ${Math.min(70,v0*8)}-6-8m6 8 6-8`} stroke="#f97316" strokeWidth="2.5"/><text x="150" y="166" textAnchor="middle" fill="currentColor" fontSize="11">p = ρgh · điểm đo sâu {v0} m</text></>);
    }

    if (simKey === 'trig-circle' || simKey === 'pendulum-wave') {
      const rad = (v0 * Math.PI) / 180;
      const cx = 160 + Math.cos(rad) * 58;
      const cy = 90 - Math.sin(rad) * 58;
      const wavePts = Array.from({ length: 28 }, (_, i) => {
        const x = 18 + i * 10;
        const y = 90 - Math.sin(i * 0.35 * (simKey === 'pendulum-wave' ? v2 : 1) + rad) * (simKey === 'pendulum-wave' ? v1 * 4 : 36);
        return `${x},${y.toFixed(1)}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <line x1="20" y1="90" x2="300" y2="90" stroke="currentColor" strokeOpacity="0.2" />
          {simKey === 'trig-circle' ? (
            <>
              <line x1="160" y1="15" x2="160" y2="165" stroke="currentColor" strokeOpacity="0.2" />
              <circle cx="160" cy="90" r="58" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
              <line x1="160" y1="90" x2={cx} y2={cy} stroke="#2563eb" strokeWidth="2.5" />
              <circle cx={cx} cy={cy} r="5" fill="#2563eb" />
              {v1 === 1 && <circle cx={320 - cx} cy={cy} r="4" fill="#f59e0b" />}
              <text x="225" y="30" fill="currentColor" fontSize="10">sin(α) = {Math.sin(rad).toFixed(2)}</text>
            </>
          ) : (
            <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={wavePts} />
          )}
        </svg>
      );
    }

    if (simKey === 'vector-2d') {
      const r1 = (v0 * Math.PI) / 180;
      const r2 = (v2 * Math.PI) / 180;
      const x1 = 70 + Math.cos(r1) * v1 * 7;
      const y1 = 140 - Math.sin(r1) * v1 * 5.5;
      const x2 = 70 + Math.cos(r2) * 35;
      const y2 = 140 - Math.sin(r2) * 30;
      const xr = x1 + (x2 - 70);
      const yr = y1 + (y2 - 140);
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <line x1="70" y1="140" x2={x1} y2={y1} stroke="#2563eb" strokeWidth="2.5" />
          <line x1="70" y1="140" x2={x2} y2={y2} stroke="#f59e0b" strokeWidth="2.5" />
          <line x1="70" y1="140" x2={xr} y2={yr} stroke="#16a34a" strokeWidth="3" strokeDasharray="5 3" />
          <circle cx="70" cy="140" r="5" fill="currentColor" />
          <text x={x1 + 5} y={y1} fill="#2563eb" fontSize="10" fontWeight="bold">u</text>
          <text x={x2 + 5} y={y2} fill="#f59e0b" fontSize="10" fontWeight="bold">v</text>
          <text x={xr + 5} y={yr} fill="#16a34a" fontSize="10" fontWeight="bold">u + v</text>
        </svg>
      );
    }

    if (simKey === 'newton-forces') {
      const rad = (v0 * Math.PI) / 180;
      const topY = 150 - Math.tan(rad) * 180;
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <polygon points={`60,150 260,150 60,${Math.max(30, topY)}`} fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="145" y="100" width="28" height="20" rx="3" fill="#2563eb" transform={`rotate(${v0} 159 110)`} />
          <line x1="159" y1="110" x2="159" y2="152" stroke="#ef4444" strokeWidth="2" />
          <text x="164" y="148" fill="#ef4444" fontSize="10" fontWeight="bold">P</text>
          <line x1="159" y1="110" x2="195" y2="95" stroke="#16a34a" strokeWidth="2" />
          <text x="198" y="95" fill="#16a34a" fontSize="10" fontWeight="bold">F kéo = {v1} N</text>
        </svg>
      );
    }

    if (simKey === 'circuit-ohm') {
      const bright = Math.min(1, (v0 / v1) / 3);
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <rect x="65" y="38" width="190" height="104" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="2.5" />
          <rect x="52" y="75" width="26" height="30" rx="4" fill="#2563eb" />
          <text x="65" y="94" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">{v0}V</text>
          <rect x="135" y="28" width="50" height="20" rx="4" fill="#f59e0b" />
          <text x="160" y="42" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">{v1}Ω</text>
          <circle cx="255" cy="90" r="16" fill={`rgba(250, 204, 21, ${0.2 + bright * 0.8})`} stroke="#ca8a04" strokeWidth="2" />
          <text x="160" y="128" textAnchor="middle" fill="currentColor" fontSize="11">I = {(v0 / v1).toFixed(2)} A</text>
        </svg>
      );
    }

    if (simKey === 'thermo-gas') {
      const pistonX = 70 + (v1 / 10) * 160;
      const count = v2 * 3;
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <rect x="45" y="45" width="220" height="90" rx="6" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2.5" />
          <rect x={pistonX} y="47" width="14" height="86" fill="#64748b" />
          <line x1={pistonX + 14} y1="90" x2="290" y2="90" stroke="#64748b" strokeWidth="5" />
          {Array.from({ length: count }, (_, i) => (
            <circle
              key={i}
              cx={60 + ((i * 29 + v0) % Math.max(20, pistonX - 65))}
              cy={60 + ((i * 23) % 60)}
              r="4"
              fill="#ef4444"
            />
          ))}
          <text x="55" y="34" fill="currentColor" fontSize="10">T = {v0} K · V = {v1} L</text>
        </svg>
      );
    }

    if (simKey === 'redox-battery') {
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <rect x="45" y="65" width="75" height="85" rx="6" fill="#38bdf8" fillOpacity="0.25" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="200" y="65" width="75" height="85" rx="6" fill="#3b82f6" fillOpacity="0.25" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="65" y="48" width="14" height="80" fill="#94a3b8" />
          <rect x="240" y="48" width="14" height="80" fill="#d97706" />
          <path d="M 72 48 L 72 28 L 247 28 L 247 48" fill="none" stroke="#2563eb" strokeWidth="2.5" />
          <circle cx="160" cy="28" r="13" fill="#fff" stroke="#2563eb" strokeWidth="2" />
          <text x="160" y="32" textAnchor="middle" fill="#2563eb" fontSize="9" fontWeight="bold">e⁻ →</text>
          <path d="M 105 90 Q 160 65 215 90" fill="none" stroke="#f59e0b" strokeWidth="8" strokeOpacity="0.6" />
        </svg>
      );
    }

    if (simKey === 'stats-chart') {
      const sigma = v1 * 0.5;
      const bars = [1, 2, 3, 4, 5, 6, 7].map((x) => {
        const h = Math.round(105 * Math.exp(-Math.pow(x - (v0 - 2), 2) / (2 * sigma * sigma)));
        return { x, h: Math.max(12, h) };
      });
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <line x1="35" y1="150" x2="290" y2="150" stroke="currentColor" strokeOpacity="0.3" />
          {bars.map((b, idx) => (
            <rect key={idx} x={45 + idx * 33} y={150 - b.h} width="22" height={b.h} rx="4" fill="#2563eb" fillOpacity="0.85" />
          ))}
        </svg>
      );
    }

    if (simKey === 'organic-structure') {
      const carbonNodes = Array.from({ length: v0 }, (_, i) => ({ x: 35 + i * Math.min(34, 205 / Math.max(1, v0 - 1)), y: i % 2 ? 88 : 72 }));
      const functionName = { 1: 'OH', 2: 'COOH', 3: 'CHO', 4: 'COO' }[v2] || 'OH';
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          {carbonNodes.slice(0,-1).map((node,i)=><line key={`b${i}`} x1={node.x} y1={node.y} x2={carbonNodes[i+1].x} y2={carbonNodes[i+1].y} stroke="#64748b" strokeWidth="3"/>)}
          {carbonNodes.map((node,i)=><g key={`c${i}`}><circle cx={node.x} cy={node.y} r="13" fill="#6366f1" fillOpacity=".12" stroke="#6366f1" strokeWidth="2"/><text x={node.x} y={node.y+4} textAnchor="middle" fill="currentColor" fontSize="10">C</text></g>)}
          {Array.from({length:Math.min(v1,v0)},(_,i)=>{const node=carbonNodes[Math.min(v0-1,i+1)];return <g key={`branch${i}`}><line x1={node.x} y1={node.y} x2={node.x} y2={node.y+31} stroke="#64748b" strokeWidth="2"/><text x={node.x} y={node.y+44} textAnchor="middle" fill="#f97316" fontSize="10">CH₃</text></g>})}
          <line x1={carbonNodes[carbonNodes.length-1].x} y1={carbonNodes[carbonNodes.length-1].y} x2={carbonNodes[carbonNodes.length-1].x+30} y2={carbonNodes[carbonNodes.length-1].y-24} stroke="#10b981" strokeWidth="2.5"/>
          <text x={carbonNodes[carbonNodes.length-1].x+36} y={carbonNodes[carbonNodes.length-1].y-25} fill="#059669" fontSize="11" fontWeight="bold">{functionName}</text>
          <text x="160" y="150" textAnchor="middle" fill="currentColor" fontSize="11">Sơ đồ khung carbon minh họa · không theo tỉ lệ</text>
        </svg>
      );
    }

    if (simKey === 'function-graph' || simKey === 'calculus-integral' || simKey === 'nuclear-decay') {
      const pts = Array.from({ length: 31 }, (_, i) => {
        const xNorm = (i - 15) / 5;
        let yVal = 0;
        if (simKey === 'function-graph') yVal = v0 * 0.2 * xNorm * xNorm + v1 * 0.3 * xNorm + v2 * 0.4;
        else if (simKey === 'calculus-integral') yVal = v2 * 0.25 * xNorm * xNorm - 1;
        else yVal = 2.5 * Math.pow(0.5, i / 6) - 1.2;
        const px = 20 + i * 9.3;
        const py = Math.max(15, Math.min(165, 110 - yVal * 22));
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <line x1="20" y1="110" x2="300" y2="110" stroke="currentColor" strokeOpacity="0.2" />
          <line x1="160" y1="15" x2="160" y2="165" stroke="currentColor" strokeOpacity="0.2" />
          <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={pts} />
        </svg>
      );
    }

    if (simKey === 'kinematics-motion' && !(ragLesson?.lessonTitle || '').toLocaleLowerCase('vi').includes('ném')) {
      const title=(ragLesson?.lessonTitle||'').toLocaleLowerCase('vi');
      if (title.includes('rơi tự do')) {const distance=v1*v0+0.5*v2*v0*v0;const visualDistance=Math.min(112,distance*.12);const y=28+visualDistance;return <svg viewBox="0 0 320 180" role="img" aria-label="Mô hình rơi tự do" className="w-full h-48 rounded-md bg-surface border border-outline"><line x1="160" y1="20" x2="160" y2="150" stroke="currentColor" strokeOpacity=".25" strokeDasharray="4 4"/><line x1="110" y1="150" x2="210" y2="150" stroke="currentColor" strokeOpacity=".35" strokeWidth="2"/><circle cx="160" cy={Math.min(145,y)} r="11" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/><path d={`M185 30v${Math.max(15,visualDistance)}m0 ${Math.max(15,visualDistance)}-6-8m6 8 6-8`} stroke="#6366f1" strokeWidth="2.5"/><text x="205" y="62" fill="currentColor" fontSize="11">t = {v0} s</text><text x="160" y="169" textAnchor="middle" fill="currentColor" fontSize="11">s = {distance.toFixed(1)} m · bỏ qua sức cản</text></svg>;}
      const pts=Array.from({length:21},(_,i)=>{const t=(i/20)*v0;const displacement=v1*t+.5*v2*t*t;return `${25+i*13.5},${Math.max(22,Math.min(150,142-displacement*2))}`;}).join(' ');
      return <svg viewBox="0 0 320 180" role="img" aria-label="Đồ thị chuyển động theo thời gian" className="w-full h-48 rounded-md bg-surface border border-outline"><line x1="25" y1="145" x2="300" y2="145" stroke="currentColor" strokeOpacity=".35"/><line x1="25" y1="145" x2="25" y2="24" stroke="currentColor" strokeOpacity=".35"/><polyline points={pts} fill="none" stroke="#6366f1" strokeWidth="3"/><circle cx={25+v0*13.5} cy={Math.max(22,Math.min(150,142-(v1*v0+.5*v2*v0*v0)*2))} r="6" fill="#10b981"/><text x="300" y="163" textAnchor="end" fill="currentColor" fontSize="10">t (s)</text><text x="160" y="20" textAnchor="middle" fill="currentColor" fontSize="11">Đồ thị độ dịch chuyển theo thời gian</text></svg>;
    }

    if (simKey === 'kinematics-motion') {
      const rad = (v1 * Math.PI) / 180;
      const pts = Array.from({ length: 26 }, (_, i) => {
        const t = i * 0.16;
        const x = 25 + v0 * Math.cos(rad) * t * 3.8;
        const y = 155 - Math.max(0, v0 * Math.sin(rad) * t - 0.5 * v2 * t * t) * 3.8;
        return `${Math.min(305, x).toFixed(1)},${Math.max(15, y).toFixed(1)}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <line x1="20" y1="155" x2="305" y2="155" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
          <polyline fill="none" stroke="#ea580c" strokeWidth="2.5" strokeDasharray="5 3" points={pts} />
          <circle cx="25" cy="155" r="5" fill="#2563eb" />
        </svg>
      );
    }

    if (simKey === 'atom-orbitals') {
      const electronCount = Math.max(1, Math.min(18, v0 - v2));
      const shellCounts = [Math.min(electronCount, 2), Math.min(Math.max(0, electronCount - 2), 8), Math.min(Math.max(0, electronCount - 10), 8)].filter((count) => count > 0);
      const angle = (v1 * Math.PI) / 180;
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <circle cx="160" cy="90" r="13" fill="#ef4444" />
          <text x="160" y="94" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">+{v0}</text>
          {shellCounts.map((count, s) => {
            const r = 30 + s * 23;
            return (
              <g key={s}>
                <circle cx="160" cy="90" r={r} fill="none" stroke="currentColor" strokeOpacity="0.3" />
                {Array.from({length:count},(_,electron)=>{const a=angle+(2*Math.PI*electron/count)+(s*.22);return <circle key={electron} cx={160+Math.cos(a)*r} cy={90+Math.sin(a)*r} r="3.5" fill="#2563eb"/>;})}
                <text x={160+r+4} y="94" fill="currentColor" fontSize="9">{count}e⁻</text>
              </g>
            );
          })}
          <text x="160" y="165" textAnchor="middle" fill="currentColor" fontSize="10">Số e⁻ đang xét: {electronCount}{v2 ? ` (ion ${v2>0?'+':'−'}${Math.abs(v2)})` : ' (nguyên tử trung hòa)'}</text>
        </svg>
      );
    }

    const fill = simKey === 'ph-titration'
      ? (v0 < 5 ? '#ef4444' : v0 < 7 ? '#f59e0b' : v0 === 7 ? '#22c55e' : '#3b82f6')
      : `rgba(180, 83, 9, ${(0.15 + (v0 / 120) * 0.65).toFixed(2)})`;
    return (
      <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
        <rect x="115" y="30" width="90" height="120" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
        <rect x="118" y="65" width="84" height="82" rx="6" fill={fill} />
        <text x="160" y="112" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="bold">
          {simKey === 'ph-titration' ? `pH ${v0}` : `${v0}°C`}
        </text>
      </svg>
    );
  };

  return (
    <div className="rounded-xl bg-surface-sidebar border border-outline p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-primary">
            {simMeta?.title || profile.label}
          </h3>
          <p className="text-xs sm:text-sm opacity-80 mt-0.5">{profile.appHint}</p>
          {Array.isArray(simMeta?.controls) && simMeta.controls.length > 0 && <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Các thông số của mô hình">{simMeta.controls.map((control) => <li key={control} className="rounded-full border border-outline bg-surface px-2.5 py-1 text-[11px] font-medium text-on-surface-muted">{control}</li>)}</ul>}
        </div>
        <button
          type="button"
          onClick={() => {
            setPlaying((p) => !p);
            if (typeof onBumpMastery === 'function') onBumpMastery(2);
          }}
          className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-primary text-white hover:opacity-90 transition"
        >
          {playing ? 'Tạm dừng' : 'Chạy mô phỏng'}
        </button>
      </div>

      {renderSvg()}

      <div className="rounded-lg bg-surface-container border border-outline px-3.5 py-2.5 text-xs sm:text-sm font-medium text-primary">
        {readout}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {profile.sliders.map((slider, idx) => (
          <label key={slider.label} className="flex flex-col gap-1 text-xs">
            <span className="flex justify-between font-medium">
              <span>{slider.label}</span>
              <span className="text-primary font-semibold">{values[idx]}</span>
            </span>
            <input
              type="range"
              min={slider.min}
              max={slider.max}
              step={slider.step}
              value={values[idx]}
              onChange={(e) => {
                const val = Number(e.target.value);
                setValues((prev) => prev.map((x, i) => (i === idx ? val : x)));
              }}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export default Simulation;
