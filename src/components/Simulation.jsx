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
    label: 'Vectơ hợp lực & Tọa độ phẳng',
    appHint: 'Ứng dụng: Tính hợp lực kéo của 2 tàu lai dắt tàu lớn hoặc 2 dây cáp treo biển hiệu.',
    sliders: [
      { label: 'Góc lực F₁ (°)', min: 0, max: 180, step: 5, def: 25 },
      { label: 'Độ lớn F₁ (N)', min: 20, max: 100, step: 5, def: 60 },
      { label: 'Góc lực F₂ (°)', min: 0, max: 180, step: 5, def: 75 },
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
    appHint: 'Ứng dụng: Tạo hương thơm trái cây (ester), nấu xà phòng và chế tạo nhựa polymer.',
    sliders: [
      { label: 'Số nguyên tử C mạch chính', min: 1, max: 6, step: 1, def: 2 },
      { label: 'Nhiệt độ phản ứng (°C)', min: 25, max: 120, step: 5, def: 75 },
      { label: 'Hiệu suất xúc tác (%)', min: 40, max: 95, step: 5, def: 80 },
    ],
  },
};

function defaultSimKeyForSubject(subject) {
  if (subject === 'ly') return 'pendulum-wave';
  if (subject === 'hoa') return 'chem-equilibrium';
  if (subject === 'van') return 'none';
  return 'trig-circle';
}

export function Simulation({ subject, ragLesson, externalPreset, onBumpMastery }) {
  const simMeta = ragLesson?.simulation;
  const simKey = simMeta ? simMeta.simKey : defaultSimKeyForSubject(subject);

  if (simMeta && simMeta.enabled === false) return null;
  if (!simKey || simKey === 'none') return null;

  const profile = SIM_PROFILES[simKey] || SIM_PROFILES['trig-circle'];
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
        const f2 = 50;
        const sum = Math.sqrt(v1 * v1 + f2 * f2 + 2 * v1 * f2 * Math.cos((dAngle * Math.PI) / 180));
        return `|F₁| = ${v1} N, |F₂| = ${f2} N, lệch ${dAngle}° → Hợp lực F ≈ ${sum.toFixed(1)} N`;
      }
      case 'calculus-integral': {
        const x0 = v0 * 0.2;
        const slope = 2 * v2 * 0.3 * x0;
        return `Tại x₀ = ${x0.toFixed(1)}: độ dốc tiếp tuyến ≈ ${slope.toFixed(2)} · Chia n = ${v1} dải`;
      }
      case 'stats-chart':
        return `Trung bình μ = ${v0} · Độ lệch chuẩn σ = ${(v1 * 0.5).toFixed(1)} · Cỡ mẫu n = ${v2 * 10}`;
      case 'kinematics-motion': {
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
        const shells = v0 <= 2 ? 1 : v0 <= 10 ? 2 : 3;
        return `Z = ${v0} · ${shells} lớp electron · Điện tích ion: ${v2 >= 0 ? `+${v2}` : v2}`;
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
        const yields = Math.min(98, Math.round(v2 * (0.7 + v1 / 400)));
        return `Mạch ${v0}C · Nhiệt độ ${v1}°C · Hiệu suất tạo sản phẩm ước tính ~${yields}%`;
      }
      default:
        return '';
    }
  }, [simKey, values]);

  const renderSvg = () => {
    const [v0, v1, v2] = values;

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
      const x1 = 70 + Math.cos(r1) * v1 * 1.1;
      const y1 = 140 - Math.sin(r1) * v1 * 0.85;
      const x2 = 70 + Math.cos(r2) * 55;
      const y2 = 140 - Math.sin(r2) * 55;
      const xr = x1 + (x2 - 70);
      const yr = y1 + (y2 - 140);
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <line x1="70" y1="140" x2={x1} y2={y1} stroke="#2563eb" strokeWidth="2.5" />
          <line x1="70" y1="140" x2={x2} y2={y2} stroke="#f59e0b" strokeWidth="2.5" />
          <line x1="70" y1="140" x2={xr} y2={yr} stroke="#16a34a" strokeWidth="3" strokeDasharray="5 3" />
          <circle cx="70" cy="140" r="5" fill="currentColor" />
          <text x={x1 + 5} y={y1} fill="#2563eb" fontSize="10" fontWeight="bold">F₁</text>
          <text x={x2 + 5} y={y2} fill="#f59e0b" fontSize="10" fontWeight="bold">F₂</text>
          <text x={xr + 5} y={yr} fill="#16a34a" fontSize="10" fontWeight="bold">Hợp lực F</text>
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
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <rect x="25" y="65" width="80" height="46" rx="8" fill="#2563eb" fillOpacity="0.15" stroke="#2563eb" />
          <text x="65" y="92" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="bold">Mạch {v0}C</text>
          <line x1="108" y1="88" x2="195" y2="88" stroke="#f59e0b" strokeWidth="3" />
          <text x="152" y="78" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="bold">{v1}°C · {v2}%</text>
          <rect x="200" y="65" width="95" height="46" rx="8" fill="#16a34a" fillOpacity="0.15" stroke="#16a34a" />
          <text x="247" y="92" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="bold">Sản phẩm</text>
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
      const shells = v0 <= 2 ? 1 : v0 <= 10 ? 2 : 3;
      const angle = (v1 * Math.PI) / 180;
      return (
        <svg viewBox="0 0 320 180" className="w-full h-48 rounded-md bg-surface border border-outline">
          <circle cx="160" cy="90" r="11" fill="#ef4444" />
          <text x="160" y="94" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">+{v0}</text>
          {Array.from({ length: shells }, (_, s) => {
            const r = 28 + s * 22;
            const ex = 160 + Math.cos(angle + s) * r;
            const ey = 90 + Math.sin(angle + s) * r;
            return (
              <g key={s}>
                <circle cx="160" cy="90" r={r} fill="none" stroke="currentColor" strokeOpacity="0.3" />
                <circle cx={ex} cy={ey} r="4" fill="#2563eb" />
              </g>
            );
          })}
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-primary">
            {simMeta?.title || profile.label}
          </h3>
          <p className="text-xs sm:text-sm opacity-80 mt-0.5">{profile.appHint}</p>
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
