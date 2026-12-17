const SIM_NAMES = {
  'logic-truth': 'Bảng chân trị', 'set-venn': 'Sơ đồ Ven', 'inequality-plane': 'Miền nghiệm bất phương trình',
  'triangle-trig': 'Hệ thức lượng trong tam giác', 'trig-circle': 'Đường tròn lượng giác', 'vector-2d': 'Vectơ phẳng',
  'coordinate-geometry': 'Hình học tọa độ', 'spatial-geometry': 'Hình học không gian', 'function-graph': 'Đồ thị hàm số',
  'sequence-growth': 'Dãy số và cấp số', 'combinatorics': 'Quy tắc đếm và tổ hợp', 'probability-experiment': 'Xác suất thực nghiệm',
  'stats-chart': 'Biểu đồ thống kê', 'chemical-bonding': 'Mô hình liên kết hóa học', 'reaction-pathway': 'Sơ đồ phản ứng',
  'reaction-energy': 'Năng lượng phản ứng', 'reaction-rate': 'Tốc độ phản ứng', 'gas-equilibrium': 'Cân bằng hóa học',
  'ph-titration': 'Thang pH', 'organic-structure': 'Cấu trúc hợp chất hữu cơ', 'metal-lattice': 'Mạng tinh thể kim loại',
  'complex-ion': 'Mô hình phức chất', 'redox-battery': 'Pin điện hóa và oxi hóa – khử', 'atom-orbitals': 'Mô hình nguyên tử',
  'periodic-trends': 'Xu hướng tuần hoàn', 'nuclear-model': 'Mô hình hạt nhân', 'nuclear-decay': 'Phân rã phóng xạ',
  'kinematics-motion': 'Đồ thị chuyển động', 'newton-forces': 'Sơ đồ lực', 'energy-transform': 'Chuyển hóa năng lượng',
  'momentum-collision': 'Va chạm và động lượng', 'pendulum-wave': 'Dao động điều hòa', 'wave-propagation': 'Sóng truyền',
  'electric-field': 'Điện trường', 'circuit-ohm': 'Mạch điện', 'thermal-process': 'Truyền nhiệt', 'thermo-gas': 'Khí lí tưởng',
  'magnetic-field': 'Từ trường', 'calculus-integral': 'Đạo hàm và tích phân',
};

function illustrationType(lesson, chapterTitle) {
  const key = lesson?.simulation?.enabled ? lesson.simulation.simKey : '';
  const title = chapterTitle.toLocaleLowerCase('vi');
  if (/tập hợp/.test(title)) return 'venn';
  if (/bất phương trình/.test(title)) return 'plane';
  if (/hệ thức lượng trong tam giác/.test(title)) return 'triangle';
  if (/mệnh đề/.test(title)) return 'logic';
  if (/đại số tổ hợp/.test(title)) return 'combinatorics';
  if (/tọa độ trong mặt phẳng|phương pháp tọa độ/.test(title)) return 'coordinate';
  if (/không gian|vectơ trong không gian|quan hệ song song|quan hệ vuông góc/.test(title)) return 'spatial';
  if (/dao động/.test(title)) return 'pendulum';
  if (/sóng/.test(title)) return 'wave';
  if (/điện trường/.test(title)) return 'electric';
  if (/dòng điện|mạch điện|điện phân|pin điện/.test(title)) return 'circuit';
  if (/kim loại|hợp kim|tinh thể/.test(title)) return 'metal';
  if (/phức chất/.test(title)) return 'complex';
  if (/nguyên tử|hạt nhân|phóng xạ/.test(title)) return 'atom';
  if (/hóa học hữu cơ|hydrocarbon|ester|lipid|carbohydrate|polymer|alcohol|phenol|carbonyl|carboxylic|amino acid|protein/.test(title)) return 'molecule';
  if (/từ trường/.test(title)) return 'magnetic';
  if (/nhiệt|khí lí tưởng/.test(title)) return 'thermal';
  if (/động lượng/.test(title)) return 'collision';
  if (/chuyển động tròn/.test(title)) return 'circular';
  if (/biến dạng|đàn hồi|lò xo/.test(title)) return 'spring';
  if (/áp suất chất lỏng/.test(title)) return 'fluid';
  if (/lò xo|biến dạng/.test(title)) return 'spring';
  if (/năng lượng|công suất/.test(title)) return 'energy';
  if (/động lực học|lực/.test(title)) return 'forces';
  if (/động học|chuyển động/.test(title)) return 'motion';
  if (/xác suất/.test(title)) return 'probability';
  if (/dãy số|cấp số/.test(title)) return 'sequence';
  if (/thống kê|mẫu số liệu/.test(title)) return 'stats';
  if (/lượng giác/.test(title)) return 'trig';
  if (/hàm số|giới hạn|đạo hàm|tích phân/.test(title)) return 'function';
  if (/vectơ/.test(title)) return 'vector';
  if (key === 'set-venn') return 'venn';
  if (key === 'inequality-plane') return 'plane';
  if (key === 'triangle-trig') return 'triangle';
  if (key === 'logic-truth') return 'logic';
  if (key === 'probability-experiment') return 'probability';
  if (key === 'coordinate-geometry') return 'coordinate';
  if (key === 'spatial-geometry') return 'spatial';
  if (key === 'metal-lattice') return 'metal';
  if (key === 'complex-ion') return 'complex';
  if (key === 'reaction-pathway') return 'reaction';
  if (key === 'nuclear-model' || key === 'atom-orbitals') return 'atom';
  if (key === 'wave-propagation' || key === 'pendulum-wave') return 'wave';
  if (key === 'electric-field') return 'electric';
  if (key === 'magnetic-field') return 'magnetic';
  if (key === 'circuit-ohm' || key === 'redox-battery') return 'circuit';
  if (key === 'thermal-process' || key === 'thermo-gas') return 'thermal';
  if (key === 'momentum-collision') return 'collision';
  if (key === 'energy-transform' || key === 'reaction-energy') return 'energy';
  if (key === 'kinematics-motion') return 'motion';
  if (key === 'newton-forces') return 'forces';
  if (key === 'circular-motion') return 'circular';
  if (key === 'spring-motion') return 'spring';
  if (key === 'fluid-pressure') return 'fluid';
  if (key === 'stats-chart') return 'stats';
  if (key === 'sequence-growth') return 'sequence';
  if (key === 'trig-circle') return 'trig';
  if (key === 'function-graph' || key === 'calculus-integral') return 'function';
  if (key === 'organic-structure' || key === 'chemical-bonding' || key === 'gas-equilibrium' || key === 'ph-titration' || key === 'reaction-rate') return 'molecule';
  return 'book';
}

export function buildCurriculumFromRag(lessons, subject, grade, fallback = []) {
  const eligible = (lessons || []).filter((lesson) => lesson?.status === 'ready'
    && lesson.subject === subject && Number(lesson.grade) === Number(grade)
    && lesson.chapterId && lesson.chapterTitle && lesson.lessonTitle);
  if (!eligible.length) return fallback;

  const groups = new Map();
  for (const lesson of eligible) {
    const groupId = `${lesson.bookId || ''}:${lesson.chapterId}`;
    if (!groups.has(groupId)) groups.set(groupId, []);
    groups.get(groupId).push(lesson);
  }
  return [...groups.entries()].map(([id, group]) => {
    group.sort((a, b) => Number(a.lessonNumber || 0) - Number(b.lessonNumber || 0));
    const chapterTitle = group[0].chapterTitle;
    const simKeys = [...new Set(group.filter((item) => item.simulation?.enabled && item.simulation.simKey !== 'none').map((item) => item.simulation.simKey))];
    const sim = simKeys.length === 1 ? (SIM_NAMES[simKeys[0]] || 'Mô phỏng tương tác')
      : simKeys.length > 1 ? 'Mô hình riêng theo từng bài' : 'Tình huống và học liệu theo bài';
    return {
      id,
      title: chapterTitle,
      bookTitle: group[0].bookTitle,
      lessonsCount: group.length,
      sim,
      svgType: illustrationType(group.find((item) => item.simulation?.enabled) || group[0], chapterTitle),
      lessons: group.map((item) => `Bài ${item.lessonNumber}: ${item.lessonTitle}`),
    };
  }).sort((a, b) => {
    const aNum = Number(a.lessons[0]?.match(/Bài (\d+)/)?.[1] || 0);
    const bNum = Number(b.lessons[0]?.match(/Bài (\d+)/)?.[1] || 0);
    return aNum - bNum || a.title.localeCompare(b.title, 'vi');
  });
}
