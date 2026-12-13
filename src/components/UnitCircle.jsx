import { useMemo, useState } from 'react';

export default function UnitCircle({ prompt }) {
  const [degrees, setDegrees] = useState(60);
  const point = useMemo(() => {
    const angle = degrees * Math.PI / 180;
    return { x: 150 + 88 * Math.cos(angle), y: 130 - 88 * Math.sin(angle), sin: Math.sin(angle), cos: Math.cos(angle) };
  }, [degrees]);
  return <div className="simulation-card">
    <div className="simulation-heading"><div><span className="live-label"><i/> TƯƠNG TÁC</span><h3>Đường tròn lượng giác</h3></div><span className="sim-tag">MÔ PHỎNG MẪU</span></div>
    <svg viewBox="0 0 300 260" role="img" aria-label={`Góc ${degrees} độ trên đường tròn lượng giác`}>
      <line x1="32" y1="130" x2="268" y2="130" className="axis"/><line x1="150" y1="20" x2="150" y2="240" className="axis"/>
      <circle cx="150" cy="130" r="88" className="unit-circle"/>
      <line x1={point.x} y1={point.y} x2={point.x} y2="130" className="projection"/>
      <line x1="150" y1="130" x2={point.x} y2={point.y} className="radius"/>
      <circle cx={point.x} cy={point.y} r="6" className="point"/><text x="250" y="120" className="svg-label">x</text><text x="157" y="27" className="svg-label">y</text>
    </svg>
    <div className="sim-values"><span>Góc <b>{degrees}°</b></span><span>cos α <b>{point.cos.toFixed(2)}</b></span><span>sin α <b>{point.sin.toFixed(2)}</b></span></div>
    <input aria-label="Điều chỉnh góc" type="range" min="0" max="360" value={degrees} onChange={(event) => setDegrees(Number(event.target.value))}/>
    <p className="sim-prompt">{prompt}</p>
  </div>;
}
