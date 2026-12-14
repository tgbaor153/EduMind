import React, { useEffect, useRef, useState } from 'react';

const CONFIG = {
  toan: {
    labels: ['Góc lượng giác α', 'Biên độ A', 'Tần số góc ω'],
    min: [0, 0.5, 0.5], max: [360, 1.6, 2.5], step: [1, 0.1, 0.25], initial: [60, 1, 1],
  },
  ly: {
    labels: ['Pha dao động (ωt + φ)', 'Biên độ A (cm)', 'Tần số góc ω (rad/s)'],
    min: [0, 2, 1], max: [360, 10, 6], step: [5, 0.5, 0.5], initial: [60, 6, 2],
  },
  hoa: {
    labels: ['Nhiệt độ T (°C)', 'Áp suất P (atm)', 'Nồng độ NO₂ thêm (M)'],
    min: [0, 1, 0.2], max: [100, 5, 2], step: [5, 0.2, 0.1], initial: [25, 1.6, 0.8],
  },
  van: {
    labels: ['Tiến trình văn bản (%)', 'Điểm nhìn (1: Ngoài → 3: Trong)', 'Nhịp điệu cảm xúc (%)'],
    min: [0, 1, 20], max: [100, 3, 100], step: [5, 1, 5], initial: [55, 2, 65],
  },
};

const presets = {
  toan: [
    { label: '0°', values: [0, 1, 1] }, { label: '30°', values: [30, 1, 1] },
    { label: '45°', values: [45, 1, 1] }, { label: '60°', values: [60, 1, 1] },
    { label: '90°', values: [90, 1, 1] }, { label: '120°', values: [120, 1, 1] },
    { label: '150°', values: [150, 1, 1] }, { label: '180°', values: [180, 1, 1] },
  ],
  ly: [
    { label: 'Biên dương (+A)', values: [0, 6, 2] }, { label: 'VTCB (v max)', values: [90, 6, 2] },
    { label: 'Biên âm (-A)', values: [180, 6, 2] },
  ],
  hoa: [
    { label: 'Chuẩn (25°C)', values: [25, 1.6, 0.8] }, { label: 'Đun nóng (85°C)', values: [85, 1.6, 0.8] },
    { label: 'Nén áp suất cao', values: [25, 4.6, 0.8] },
  ],
  van: [
    { label: 'Mở đầu', values: [15, 1, 40] }, { label: 'Bước ngoặt', values: [45, 2, 65] },
    { label: 'Cao trào nội tâm', values: [75, 3, 85] }, { label: 'Kết mở', values: [95, 3, 70] },
  ],
};

const pathFrom = (fn, x0, x1, step = 3) => {
  const pts = [];
  for (let x = x0; x <= x1; x += step) pts.push(`${x === x0 ? 'M' : 'L'} ${x.toFixed(1)} ${fn(x).toFixed(1)}`);
  return pts.join(' ');
};

function TrigDiagram({ values, showSin, showCos, showSymmetry, onDrag }) {
  const [degree, amp, frequency] = values;
  const rad = degree * Math.PI / 180;
  const radius = Math.min(92, 68 * amp);
  const cx = 135, cy = 145;
  const x = cx + radius * Math.cos(rad), y = cy - radius * Math.sin(rad);
  const symDegree = (180 - degree + 360) % 360;
  const sx = cx + radius * Math.cos(symDegree * Math.PI / 180);
  const sy = cy - radius * Math.sin(symDegree * Math.PI / 180);
  const sinPath = pathFrom((px) => cy - radius * Math.sin(((px - 305) / 420) * Math.PI * 2 * frequency + rad), 305, 725, 3);
  const cosPath = pathFrom((px) => cy - radius * Math.cos(((px - 305) / 420) * Math.PI * 2 * frequency + rad), 305, 725, 3);
  return <svg viewBox="0 0 760 290" className="w-full select-none touch-none" role="img" aria-label="Mô phỏng đường tròn lượng giác và đồ thị sin, cos" onPointerDown={onDrag} onPointerMove={onDrag}>
    <rect x="0" y="0" width="760" height="290" rx="12" fill="var(--sim-bg)" />
    <g stroke="var(--sim-axis)" strokeWidth="1.2"><line x1="35" y1={cy} x2="265" y2={cy}/><line x1={cx} y1="28" x2={cx} y2="262"/><line x1="305" y1={cy} x2="735" y2={cy}/><line x1="305" y1="36" x2="305" y2="254"/></g>
    <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--sim-primary)" strokeWidth="2.5" />
    <circle cx={cx} cy={cy} r="3" fill="var(--sim-text)" />
    <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--sim-primary)" strokeWidth="2.5" />
    <line x1={x} y1={y} x2={x} y2={cy} stroke="#0D9488" strokeDasharray="4 4" strokeWidth="1.5" />
    <line x1={cx} y1={y} x2={x} y2={y} stroke="#D97706" strokeDasharray="4 4" strokeWidth="1.5" />
    {showSymmetry && <><line x1={cx} y1={sy} x2={sx} y2={sy} stroke="#D97706" strokeDasharray="5 4"/><circle cx={sx} cy={sy} r="6" fill="#D97706"/><text x={sx+9} y={sy-8} fontSize="11" fill="#D97706">M₂</text></>}
    <circle cx={x} cy={y} r="7" fill="#7C3AED" stroke="white" strokeWidth="2"/><text x={x+10} y={y-9} fill="var(--sim-text)" fontSize="12" fontWeight="700">M₁</text>
    <text x="140" y="20" fill="var(--sim-text)" fontSize="12">Đường tròn đơn vị</text>
    <text x="38" y="160" fill="var(--sim-muted)" fontSize="10">−1</text><text x="250" y="160" fill="var(--sim-muted)" fontSize="10">1</text>
    {showSin && <path d={sinPath} fill="none" stroke="#0D9488" strokeWidth="2.3"/>}
    {showCos && <path d={cosPath} fill="none" stroke="#D97706" strokeWidth="2.3"/>}
    <text x="330" y="22" fill="var(--sim-text)" fontSize="12">Đồ thị theo pha</text>
    <text x="318" y="276" fill="var(--sim-muted)" fontSize="10">0</text><text x="710" y="276" fill="var(--sim-muted)" fontSize="10">2π</text>
  </svg>;
}

function PhysicsDiagram({ values }) {
  const [degree, amp, omega] = values;
  const rad = degree * Math.PI / 180;
  const displacement = amp * Math.cos(rad);
  const velocity = -omega * amp * Math.sin(rad);
  const xMass = 170 + 70 * Math.cos(rad);
  const wave = pathFrom((px) => 142 - 35 * Math.cos(((px - 320) / 390) * Math.PI * 2 + rad), 320, 720, 3);
  const spring = Array.from({ length: 9 }, (_, i) => `${35 + i * ((xMass - 50) / 9)} ${i % 2 ? 92 : 128}`).join(' ');
  return <svg viewBox="0 0 760 290" className="w-full" role="img" aria-label="Mô phỏng con lắc lò xo và dao động điều hòa">
    <rect width="760" height="290" rx="12" fill="var(--sim-bg)"/>
    <line x1="24" y1="110" x2="285" y2="110" stroke="var(--sim-axis)" strokeWidth="2"/><path d={`M 35 110 L ${spring}`} fill="none" stroke="#0D9488" strokeWidth="3"/>
    <rect x={xMass-18} y="88" width="38" height="44" rx="6" fill="#7C3AED"/><line x1="170" y1="56" x2="170" y2="180" stroke="var(--sim-axis)" strokeDasharray="4 4"/>
    <path d={`M ${xMass} 82 L ${xMass + Math.sign(velocity || 1)*Math.min(45,Math.abs(velocity)*5)} 55`} stroke="#0D9488" strokeWidth="3" fill="none"/><text x="24" y="35" fill="var(--sim-text)" fontSize="13">Con lắc lò xo</text>
    <line x1="305" y1="142" x2="730" y2="142" stroke="var(--sim-axis)"/><path d={wave} fill="none" stroke="#7C3AED" strokeWidth="2.7"/><line x1="320" y1="40" x2="320" y2="240" stroke="var(--sim-axis)" strokeDasharray="4 4"/><text x="330" y="28" fill="var(--sim-text)" fontSize="12">Đồ thị li độ x(t)</text>
    <text x="24" y="220" fill="var(--sim-text)" fontSize="13">x = {displacement.toFixed(2)} cm</text><text x="24" y="244" fill="var(--sim-text)" fontSize="13">v = {velocity.toFixed(2)} cm/s</text><text x="24" y="268" fill="var(--sim-muted)" fontSize="11">T = {(2*Math.PI/omega).toFixed(2)} s</text>
  </svg>;
}

function ChemistryDiagram({ values }) {
  const [temp, pressure, extra] = values;
  const no2Ratio = Math.max(0.12, Math.min(0.88, 0.35 + (temp - 25) * 0.0048 - (pressure - 1.5) * 0.09 + (extra - 0.8) * 0.14));
  const dots = Array.from({ length: 22 }, (_, i) => ({ x: 60 + ((i * 47 + Math.round(temp)) % 250), y: 52 + ((i * 59 + Math.round(pressure * 13)) % 150), color: i / 22 < no2Ratio ? '#B45309' : '#64748B' }));
  const status = no2Ratio > .52 ? 'Chuyển dịch nghịch: tạo thêm NO₂' : no2Ratio < .4 ? 'Chuyển dịch thuận: tạo thêm N₂O₄' : 'Cân bằng động';
  return <svg viewBox="0 0 760 290" className="w-full" role="img" aria-label="Mô phỏng cân bằng hóa học NO2 và N2O4">
    <rect width="760" height="290" rx="12" fill="var(--sim-bg)"/>
    <rect x="25" y="30" width="330" height="220" rx="22" fill={`rgba(180,83,9,${0.06+no2Ratio*.24})`} stroke="var(--sim-axis)" strokeWidth="2"/>
    {dots.map((dot, i)=><circle key={i} cx={dot.x} cy={dot.y} r="8" fill={dot.color} opacity=".82"/>)}
    <text x="390" y="70" fill="var(--sim-text)" fontSize="20" fontWeight="700">2NO₂ ⇌ N₂O₄</text>
    <text x="390" y="112" fill="var(--sim-muted)" fontSize="14">Tỉ lệ NO₂ ước tính: {(no2Ratio*100).toFixed(0)}%</text>
    <rect x="390" y="132" width="300" height="15" rx="8" fill="var(--sim-axis)"/><rect x="390" y="132" width={300*no2Ratio} height="15" rx="8" fill="#B45309"/>
    <text x="390" y="184" fill="var(--sim-text)" fontSize="14">{status}</text>
    <text x="390" y="218" fill="var(--sim-muted)" fontSize="12">Tăng nhiệt độ ưu tiên chiều thu nhiệt.</text>
    <text x="390" y="238" fill="var(--sim-muted)" fontSize="12">Tăng áp suất ưu tiên phía ít mol khí hơn.</text>
  </svg>;
}

function LiteratureDiagram({ values }) {
  const [progress, viewpoint, rhythm] = values;
  const depth = (viewpoint - 1) / 2;
  const path = pathFrom((x) => 210 - (Math.sin((x/760)*Math.PI*2) * (22 + rhythm*.55) + (x/760)*35), 30, 730, 4);
  return <svg viewBox="0 0 760 290" className="w-full" role="img" aria-label="Mô phỏng điểm nhìn và nhịp điệu tự sự">
    <rect width="760" height="290" rx="12" fill="var(--sim-bg)"/>
    <line x1="35" y1="230" x2="730" y2="230" stroke="var(--sim-axis)"/><line x1="35" y1="42" x2="35" y2="230" stroke="var(--sim-axis)"/>
    <path d={path} fill="none" stroke="#D97706" strokeWidth="3"/><line x1={35 + progress*6.9} y1="45" x2={35 + progress*6.9} y2="230" stroke="#7C3AED" strokeDasharray="5 4" strokeWidth="2"/>
    <circle cx={35 + progress*6.9} cy={210 - (Math.sin((progress/100)*Math.PI*2) * (22 + rhythm*.55) + (progress/100)*35)} r="8" fill="#7C3AED"/>
    <text x="55" y="35" fill="var(--sim-text)" fontSize="13" fontWeight="600">Đường cong nhịp điệu cảm xúc</text>
    <text x="55" y="260" fill="var(--sim-muted)" fontSize="12">Mở đầu</text><text x="660" y="260" fill="var(--sim-muted)" fontSize="12">Kết thúc</text>
    <rect x="560" y="55" width="135" height="58" rx="10" fill={`rgba(217,119,6,${.12 + depth*.25})`} stroke="#D97706"/><text x="578" y="80" fill="var(--sim-text)" fontSize="12">Điểm nhìn</text><text x="578" y="100" fill="var(--sim-text)" fontSize="18" fontWeight="700">{viewpoint===1?'Bên ngoài':viewpoint===2?'Gần nhân vật':'Nội tâm'}</text>
  </svg>;
}

export function Simulation({ subject, externalPreset, onBumpMastery }) {
  const config = CONFIG[subject] || CONFIG.toan;
  const [values, setValues] = useState(config.initial);
  const [showSin, setShowSin] = useState(true);
  const [showCos, setShowCos] = useState(false);
  const [showSymmetry, setShowSymmetry] = useState(false);
  const [playing, setPlaying] = useState(false);
  const svgRef = useRef(null);
  const dragging = useRef(false);

  useEffect(() => { setValues(config.initial); setPlaying(false); }, [subject]);
  useEffect(() => {
    if (!externalPreset || externalPreset.subject !== subject) return;
    const nextValues = [externalPreset.s1 ?? config.initial[0], externalPreset.s2 ?? config.initial[1], externalPreset.s3 ?? config.initial[2]];
    if (nextValues.every((value) => Number.isFinite(Number(value)))) {
      setValues(nextValues.map(Number));
    }
    if (typeof externalPreset.showSin === 'boolean') setShowSin(externalPreset.showSin);
    if (typeof externalPreset.showCos === 'boolean') setShowCos(externalPreset.showCos);
    if (typeof externalPreset.showSymmetry === 'boolean') setShowSymmetry(externalPreset.showSymmetry);
    setPlaying(false);
  }, [externalPreset?.id, subject, config.initial]);
  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => setValues((old) => {
      const next = old.slice();
      next[0] += subject === 'hoa' || subject === 'van' ? 5 : 5;
      if (next[0] > config.max[0]) next[0] = config.min[0];
      return next;
    }), 100);
    return () => window.clearInterval(id);
  }, [playing, subject, config.max, config.min]);

  const updateSlider = (index, value) => setValues((old) => old.map((current, i) => i === index ? Number(value) : current));
  const applyPreset = (preset) => { setValues(preset.values); setPlaying(false); };
  const onPointer = (event) => {
    if (subject !== 'toan' || (!dragging.current && event.type !== 'pointerdown')) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = ((event.clientX - rect.left) / rect.width) * 760;
    const sy = ((event.clientY - rect.top) / rect.height) * 290;
    if (event.type === 'pointerdown' && sx > 265) return;
    const deg = (Math.round(Math.atan2(145 - sy, sx - 135) * 180 / Math.PI) + 360) % 360;
    dragging.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateSlider(0, deg);
    if (event.type === 'pointerup') { dragging.current = false; onBumpMastery?.(4); }
  };

  const trig = subject === 'toan';
  const diagram = subject === 'ly'
    ? <PhysicsDiagram values={values}/>
    : subject === 'hoa'
      ? <ChemistryDiagram values={values}/>
      : subject === 'van'
        ? <LiteratureDiagram values={values}/>
        : <div ref={svgRef} onPointerDown={onPointer} onPointerMove={onPointer} onPointerUp={onPointer} onPointerCancel={() => { dragging.current = false; }}><TrigDiagram values={values} showSin={showSin} showCos={showCos} showSymmetry={showSymmetry}/></div>;

  const readouts = subject === 'toan'
    ? [{ label: 'sin(α)', value: Math.sin(values[0]*Math.PI/180).toFixed(3) }, { label: 'cos(α)', value: Math.cos(values[0]*Math.PI/180).toFixed(3) }, { label: 'tan(α)', value: Math.abs(Math.cos(values[0]*Math.PI/180))<.001?'Không xác định':(Math.tan(values[0]*Math.PI/180)).toFixed(3) }, { label: 'Góc phần tư', value: values[0]%90===0?'Trên trục':`Phần tư ${Math.floor(values[0]/90)+1}` }]
    : subject === 'ly'
      ? [{ label: 'Li độ x', value: `${(values[1]*Math.cos(values[0]*Math.PI/180)).toFixed(2)} cm` }, { label: 'Vận tốc v', value: `${(-values[2]*values[1]*Math.sin(values[0]*Math.PI/180)).toFixed(2)} cm/s` }, { label: 'Gia tốc a', value: `${(-(values[2]**2)*values[1]*Math.cos(values[0]*Math.PI/180)).toFixed(2)} cm/s²` }, { label: 'Chu kì T', value: `${(2*Math.PI/values[2]).toFixed(2)} s` }]
      : subject === 'hoa'
        ? [{ label: 'Nhiệt độ', value: `${values[0]} °C` }, { label: 'Áp suất', value: `${values[1]} atm` }, { label: 'NO₂ bổ sung', value: `${values[2].toFixed(1)} M` }, { label: 'Trạng thái', value: 'Cân bằng động' }]
        : [{ label: 'Tiến trình', value: `${values[0]}%` }, { label: 'Điểm nhìn', value: ['','Bên ngoài','Gần nhân vật','Nội tâm'][values[1]] }, { label: 'Nhịp điệu', value: `${values[2]}%` }, { label: 'Mạch truyện', value: values[0]>=70?'Cao trào':'Đang phát triển' }];

  return <section className="rounded-xl bg-background border border-outline p-4 sm:p-6 flex flex-col gap-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-title text-title-md text-on-surface">Mô phỏng tương tác</h2><p className="font-body text-body-sm text-on-surface-muted mt-1">Điều chỉnh tham số và quan sát mô hình thay đổi theo thời gian.</p></div>
      <div className="flex gap-2"><button type="button" onClick={() => setPlaying((v)=>!v)} className="rounded-full bg-primary text-on-primary px-3.5 py-2 font-label text-label-sm">{playing?'Ⅱ Tạm dừng':'▶ Chạy mô phỏng'}</button><button type="button" onClick={()=>{setValues(config.initial);setPlaying(false);setShowSin(true);setShowCos(false);setShowSymmetry(false);}} className="rounded-full bg-surface border border-outline px-3.5 py-2 font-label text-label-sm text-on-surface">Đặt lại</button></div>
    </div>
    {trig && <div className="flex flex-wrap items-center gap-2 rounded-lg bg-surface border border-outline px-3 py-2.5">
      <span className="font-label text-label-sm text-on-surface-muted mr-1">Hiển thị:</span>
      <button type="button" onClick={()=>setShowSin(v=>!v)} className={`rounded-full px-3 py-1 font-label text-label-sm ${showSin?'bg-teal-700 text-white':'bg-surface-container text-on-surface'}`}>sin(x)</button>
      <button type="button" onClick={()=>setShowCos(v=>!v)} className={`rounded-full px-3 py-1 font-label text-label-sm ${showCos?'bg-amber-600 text-white':'bg-surface-container text-on-surface'}`}>cos(x)</button>
      <button type="button" onClick={()=>setShowSymmetry(v=>!v)} className={`rounded-full px-3 py-1 font-label text-label-sm ${showSymmetry?'bg-primary text-on-primary':'bg-surface-container text-on-surface'}`}>Đối xứng sin(x)=m</button>
    </div>}
    <div className="rounded-lg bg-surface border border-outline p-2 sm:p-3 overflow-hidden sim-visual">{diagram}</div>
    <div className="flex flex-wrap items-center gap-2"><span className="font-label text-label-sm text-on-surface-muted">Thiết lập nhanh:</span>{presets[subject].map((preset)=><button key={preset.label} type="button" onClick={()=>applyPreset(preset)} className="rounded-full bg-surface-container border border-outline px-3 py-1.5 font-label text-label-sm text-on-surface hover:border-primary">{preset.label}</button>)}</div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {config.labels.map((label,index)=><label key={label} className="rounded-lg bg-surface border border-outline p-3 flex flex-col gap-2"><span className="font-label text-label-sm text-on-surface-muted">{label}</span><span className="font-mono text-primary font-semibold">{Number(values[index]).toFixed(index===0?0:1)}</span><input type="range" min={config.min[index]} max={config.max[index]} step={config.step[index]} value={values[index]} onChange={(event)=>updateSlider(index,event.target.value)} className="w-full accent-violet-700"/></label>)}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{readouts.map((item)=><div key={item.label} className="rounded-lg bg-surface-container p-3"><p className="font-label text-label-sm text-on-surface-muted">{item.label}</p><p className="font-mono text-mono-md text-on-surface mt-1">{item.value}</p></div>)}</div>
    <p className="font-body text-[11px] text-on-surface-muted">Mô hình mang tính trực quan hóa học tập; các giá trị mô phỏng được dùng để quan sát xu hướng.</p>
  </section>;
}
