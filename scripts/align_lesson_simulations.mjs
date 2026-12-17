import fs from 'node:fs';

const path = new URL('../public/data/lesson-packages.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(path, 'utf8'));
const maps = {
  hoa10: { 1:'nuclear-model',2:'atom-orbitals',3:'atom-orbitals',5:'periodic-trends',6:'periodic-trends',7:'periodic-trends',8:'periodic-trends',10:'chemical-bonding',11:'chemical-bonding',12:'chemical-bonding',13:'chemical-bonding',15:'redox-battery',17:'reaction-energy',19:'reaction-rate',21:'periodic-trends',22:'reaction-pathway' },
  hoa11: { 1:'gas-equilibrium',2:'ph-titration',4:'reaction-pathway',5:'chemical-bonding',6:'reaction-pathway',7:'reaction-pathway',8:'ph-titration',10:'organic-structure',11:'organic-structure',12:'organic-structure',13:'organic-structure',15:'organic-structure',16:'organic-structure',17:'organic-structure',19:'organic-structure',20:'organic-structure',21:'organic-structure',23:'organic-structure',24:'ph-titration' },
  hoa12: { 1:'organic-structure',2:'organic-structure',4:'organic-structure',5:'organic-structure',6:'organic-structure',8:'organic-structure',9:'organic-structure',10:'organic-structure',12:'organic-structure',13:'organic-structure',15:'redox-battery',16:'redox-battery',18:'metal-lattice',19:'redox-battery',20:'redox-battery',21:'metal-lattice',22:'redox-battery',24:'periodic-trends',25:'periodic-trends',27:'periodic-trends',28:'complex-ion',29:'complex-ion' },
  ly10: { 4:'kinematics-motion',5:'kinematics-motion',6:'kinematics-motion',7:'kinematics-motion',8:'kinematics-motion',9:'kinematics-motion',10:'kinematics-motion',11:'kinematics-motion',12:'kinematics-motion',13:'vector-2d',14:'newton-forces',15:'newton-forces',16:'vector-2d',17:'newton-forces',18:'newton-forces',19:'newton-forces',20:'newton-forces',21:'vector-2d',22:'vector-2d',23:'energy-transform',24:'energy-transform',25:'energy-transform',26:'energy-transform',27:'energy-transform',28:'momentum-collision',29:'momentum-collision',30:'momentum-collision',31:'circular-motion',32:'circular-motion',33:'spring-motion',34:'fluid-pressure' },
  ly11: { 1:'pendulum-wave',2:'pendulum-wave',3:'pendulum-wave',4:'pendulum-wave',5:'energy-transform',6:'pendulum-wave',7:'energy-transform',8:'wave-propagation',9:'wave-propagation',10:'wave-propagation',11:'wave-propagation',12:'wave-propagation',13:'wave-propagation',14:'wave-propagation',15:'wave-propagation',16:'electric-field',17:'electric-field',18:'electric-field',19:'electric-field',20:'electric-field',21:'electric-field',22:'circuit-ohm',23:'circuit-ohm',24:'circuit-ohm',25:'circuit-ohm',26:'circuit-ohm' },
  ly12: { 1:'thermal-process',2:'thermal-process',3:'thermal-process',4:'thermal-process',5:'thermal-process',6:'thermal-process',7:'thermal-process',8:'thermo-gas',9:'thermo-gas',10:'thermo-gas',11:'thermo-gas',12:'thermo-gas',13:'thermo-gas',14:'magnetic-field',15:'magnetic-field',16:'magnetic-field',17:'magnetic-field',18:'magnetic-field',19:'wave-propagation',20:'magnetic-field',21:'nuclear-model',22:'nuclear-model',23:'nuclear-decay',24:'nuclear-model',25:'nuclear-model' },
  toan10_tap1: { 1:'logic-truth',2:'set-venn',3:'inequality-plane',4:'inequality-plane',5:'triangle-trig',6:'triangle-trig',7:'vector-2d',8:'vector-2d',9:'vector-2d',10:'vector-2d',11:'vector-2d',12:'stats-chart',13:'stats-chart',14:'stats-chart' },
  toan10_tap2: { 15:'function-graph',16:'function-graph',17:'function-graph',18:'function-graph',19:'coordinate-geometry',20:'coordinate-geometry',21:'coordinate-geometry',22:'coordinate-geometry',23:'combinatorics',24:'combinatorics',25:'combinatorics',26:'probability-experiment',27:'probability-experiment' },
  toan11_tap1: { 1:'trig-circle',2:'trig-circle',3:'trig-circle',4:'trig-circle',5:'sequence-growth',6:'sequence-growth',7:'sequence-growth',8:'stats-chart',9:'stats-chart',10:'spatial-geometry',11:'spatial-geometry',12:'spatial-geometry',13:'spatial-geometry',14:'spatial-geometry',15:'function-graph',16:'function-graph',17:'function-graph' },
  toan11_tap2: { 18:'function-graph',19:'function-graph',20:'function-graph',21:'function-graph',22:'spatial-geometry',23:'spatial-geometry',24:'spatial-geometry',25:'spatial-geometry',26:'spatial-geometry',27:'spatial-geometry',28:'probability-experiment',29:'probability-experiment',30:'probability-experiment',31:'calculus-integral',32:'calculus-integral',33:'calculus-integral' },
  toan12_tap1: { 1:'function-graph',2:'function-graph',3:'function-graph',4:'function-graph',5:'calculus-integral',6:'spatial-geometry',7:'spatial-geometry',8:'spatial-geometry',9:'stats-chart',10:'stats-chart' },
  toan12_tap2: { 11:'calculus-integral',12:'calculus-integral',13:'calculus-integral',14:'spatial-geometry',15:'spatial-geometry',16:'spatial-geometry',17:'spatial-geometry',18:'probability-experiment',19:'probability-experiment' },
};

const profileTitles = {
  'atom-orbitals':'Cấu hình electron và lớp vỏ nguyên tử', 'nuclear-model':'Mô hình proton – neutron trong hạt nhân',
  'periodic-trends':'Bảng tuần hoàn và xu hướng tuần hoàn', 'chemical-bonding':'Mô hình chuyển giao / dùng chung electron',
  'redox-battery':'Pin điện hóa và chiều chuyển electron', 'reaction-energy':'Biểu đồ năng lượng phản ứng',
  'reaction-rate':'Va chạm hiệu quả và tốc độ phản ứng', 'gas-equilibrium':'Cân bằng động trong hệ khí',
  'ph-titration':'Thang pH và môi trường dung dịch', 'organic-structure':'Khung carbon và nhóm chức hợp chất hữu cơ',
  'kinematics-motion':'Đồ thị và các đại lượng chuyển động', 'function-graph':'Đồ thị và biến thiên hàm số',
  'vector-2d':'Vectơ và phép cộng vectơ trong mặt phẳng', 'newton-forces':'Sơ đồ lực tác dụng lên vật',
  'energy-transform':'Chuyển hóa động năng – thế năng', 'momentum-collision':'Va chạm và động lượng',
  'pendulum-wave':'Dao động điều hòa', 'wave-propagation':'Sóng truyền và các đại lượng sóng',
  'electric-field':'Điện tích và điện trường', 'circuit-ohm':'Mạch điện và định luật Ohm',
  'thermal-process':'Nhiệt lượng và quá trình truyền nhiệt', 'thermo-gas':'Mô hình phân tử khí và trạng thái khí',
  'magnetic-field':'Từ trường và cảm ứng điện từ', 'nuclear-decay':'Đường cong phân rã phóng xạ',
  'stats-chart':'Biểu đồ dữ liệu và đại lượng thống kê', 'probability-experiment':'Xác suất và tần suất thực nghiệm',
  'spatial-geometry':'Quan hệ hình học trong không gian', 'inequality-plane':'Miền nghiệm trên mặt phẳng tọa độ',
  'coordinate-geometry':'Đối tượng hình học trong hệ tọa độ', 'sequence-growth':'Dãy số và cấp số',
  'trig-circle':'Đường tròn lượng giác và đồ thị sin', 'calculus-integral':'Đạo hàm, tiếp tuyến và diện tích tích lũy',
  'logic-truth':'Bảng giá trị đúng – sai của mệnh đề', 'set-venn':'Sơ đồ Ven và phép toán tập hợp',
  'triangle-trig':'Mô hình tam giác và các hệ thức lượng', 'combinatorics':'Quy tắc đếm, tổ hợp và khai triển nhị thức',
  'reaction-pathway':'Sơ đồ khái quát chất tham gia – điều kiện – sản phẩm', 'metal-lattice':'Mạng tinh thể kim loại và electron tự do', 'complex-ion':'Ion trung tâm và phối tử trong phức chất',
  'circular-motion':'Chuyển động tròn và lực hướng tâm', 'spring-motion':'Lò xo và lực đàn hồi', 'fluid-pressure':'Áp suất chất lỏng theo độ sâu',
};
const profileControls = {
  'atom-orbitals':['Số hiệu nguyên tử Z','Lớp electron','Điện tích ion'], 'nuclear-model':['Số proton Z','Số neutron N'],
  'periodic-trends':['Nguyên tố Z','Chu kì','Chiều biến đổi'], 'chemical-bonding':['Kiểu liên kết','Độ phân cực','Khoảng cách hạt'],
  'redox-battery':['Cặp điện cực','Nồng độ dung dịch','Chiều electron'], 'reaction-energy':['Tiến trình phản ứng','Biến thiên enthalpy ΔH','Năng lượng hoạt hóa'],
  'reaction-rate':['Nhiệt độ','Nồng độ','Chất xúc tác'], 'gas-equilibrium':['Nhiệt độ','Áp suất','Thành phần ban đầu'],
  'ph-titration':['Giá trị pH','Thể tích dung dịch','Chỉ thị màu'], 'organic-structure':['Số nguyên tử carbon','Số nhánh','Nhóm chức'],
  'kinematics-motion':['Thời gian','Vận tốc đầu','Gia tốc'], 'function-graph':['Hệ số hàm số','Tham số đồ thị','Giá trị khảo sát'],
  'vector-2d':['Góc vectơ 1','Độ lớn vectơ 1','Góc vectơ 2'], 'newton-forces':['Góc nghiêng','Lực tác dụng','Hệ số ma sát'],
  'energy-transform':['Độ cao','Vị trí trên quỹ đạo','Mức ma sát'], 'momentum-collision':['Khối lượng vật 1','Vận tốc vật 1','Vận tốc vật 2'],
  'pendulum-wave':['Pha dao động','Biên độ','Tần số'], 'wave-propagation':['Biên độ','Tần số','Pha ban đầu'],
  'electric-field':['Điện tích q₁','Điện tích q₂','Khoảng cách r'], 'circuit-ohm':['Hiệu điện thế U','Điện trở R','Thời gian'],
  'thermal-process':['Khối lượng','Độ tăng nhiệt','Nhiệt dung riêng'], 'thermo-gas':['Nhiệt độ','Thể tích','Lượng khí'],
  'magnetic-field':['Dòng điện','Số vòng dây','Góc khung dây'], 'nuclear-decay':['Số chu kì đã qua','Lượng ban đầu','Chu kì bán rã'],
  'stats-chart':['Giá trị trung bình','Độ phân tán','Cỡ mẫu'], 'probability-experiment':['Xác suất lí thuyết','Số lần thử','Lượt thí nghiệm'],
  'spatial-geometry':['Góc nhìn','Độ cao điểm','Góc mặt phẳng'], 'inequality-plane':['Hệ số a','Hệ số b','Hệ số c'],
  'coordinate-geometry':['Tọa độ tâm x','Tọa độ tâm y','Bán kính'], 'sequence-growth':['Số hạng đầu','Công sai / công bội','Chọn cấp số'],
  'trig-circle':['Góc α','Đối xứng','Bán kính'], 'calculus-integral':['Hoành độ khảo sát','Số khoảng chia','Độ cong'],
  'logic-truth':['Mệnh đề P','Mệnh đề Q','Phép toán'], 'set-venn':['Số phần tử A','Số phần tử B','Số phần tử giao'],
  'triangle-trig':['Góc A','Góc B','Hai cạnh kề'], 'combinatorics':['Số phần tử n','Số phần tử chọn k','Phép đếm'],
  'reaction-pathway':['Giai đoạn phản ứng','Điều kiện minh họa','Tỉ lệ minh họa'], 'metal-lattice':['Mật độ mạng','Electron tự do','Điện trường ngoài'], 'complex-ion':['Số phối trí','Điện tích trung tâm','Loại phối tử'],
  'circular-motion':['Bán kính quỹ đạo','Tốc độ góc','Khối lượng'], 'spring-motion':['Độ cứng lò xo','Độ biến dạng','Khối lượng vật'], 'fluid-pressure':['Độ sâu','Khối lượng riêng','Gia tốc trọng trường'],
};
let mapped = 0;
for (const lesson of data.lessons) {
  const match = maps[lesson.bookId]?.[lesson.lessonNumber];
  const key = match || 'none';
  const sim = lesson.simulation ||= {};
  sim.enabled = key !== 'none';
  sim.simKey = key;
  if (key !== 'none') {
    sim.title = profileTitles[key] || `Mô hình trực quan: ${lesson.lessonTitle}`;
    sim.controls = profileControls[key] || [];
    if (key === 'kinematics-motion') {
      const title = lesson.lessonTitle.toLocaleLowerCase('vi');
      sim.title = title.includes('ném') ? 'Quỹ đạo chuyển động ném' : title.includes('rơi tự do') ? 'Mô hình rơi tự do' : 'Đồ thị độ dịch chuyển – thời gian';
      sim.controls = title.includes('ném') ? ['Vận tốc đầu v₀','Góc ném','Gia tốc g'] : title.includes('rơi tự do') ? ['Thời gian t','Vận tốc đầu v₀','Gia tốc g'] : ['Thời gian t','Vận tốc đầu v₀','Gia tốc a'];
    }
    mapped++;
  } else {
    sim.title = `Chưa có mô hình phù hợp: ${lesson.lessonTitle}`;
    sim.controls = [];
  }
}
fs.writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
console.log(`Aligned ${mapped}/${data.lessons.length} lesson models; ${data.lessons.length - mapped} lessons correctly remain without an interactive model.`);
