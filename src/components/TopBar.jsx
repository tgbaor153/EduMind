import { GRADES, SUBJECTS } from '../lib/lessonData';

export default function TopBar({ grade, setGrade, subject, setSubject, onHome }) {
  return <header className="topbar">
    <button className="brand" onClick={onHome} aria-label="Về trang chủ EduMind">
      <span className="brand-mark">✦</span><span><b>EduMind</b><small>Học hiểu từ gốc · KNTT</small></span>
    </button>
    <div className="top-controls">
      <div className="segmented" aria-label="Chọn khối lớp">{GRADES.map((value) => <button key={value} className={grade === value ? 'active' : ''} onClick={() => setGrade(value)}>Lớp {value}</button>)}</div>
      <div className="segmented subjects" aria-label="Chọn môn học">{SUBJECTS.map((item) => <button key={item.id} className={subject === item.id ? 'active' : ''} onClick={() => setSubject(item.id)}><span>{item.icon}</span>{item.label}</button>)}</div>
    </div>
    <div className="header-note"><span className="status-dot"/> Bám sát SGK</div>
  </header>;
}
