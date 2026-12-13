import { useEffect, useMemo, useState } from 'react';
import TopBar from './components/TopBar';
import LessonPicker from './components/LessonPicker';
import SourceList from './components/SourceList';
import UnitCircle from './components/UnitCircle';
import TutorFollowup from './components/TutorFollowup';
import { BOOKS, SUBJECTS, loadLessonData, sourcesForLesson, verifiedSourcesForLesson } from './lib/lessonData';

function Icon({ children }) { return <span className="icon" aria-hidden="true">{children}</span>; }

export default function App() {
  const [grade, setGrade] = useState(11);
  const [subject, setSubject] = useState('toan');
  const [selectedBookId, setSelectedBookId] = useState('toan11_tap1');
  const [selectedLessonId, setSelectedLessonId] = useState('toan11_tap1-bai-01');
  const [data, setData] = useState({ lessons: [], chunks: [] });
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState('lesson');

  useEffect(() => { loadLessonData().then(setData).catch((error) => setLoadError(error.message)); }, []);
  const availableBooks = useMemo(() => BOOKS.filter((book) => book.grade === grade && book.subject === subject), [grade, subject]);
  const currentBook = availableBooks.find((book) => book.id === selectedBookId) ?? availableBooks[0];
  const lessons = data.lessons.filter((lesson) => lesson.grade === grade && lesson.subject === subject && lesson.bookId === currentBook?.id);
  const lesson = lessons.find((item) => item.id === selectedLessonId) ?? lessons[0];
  const sources = lesson ? sourcesForLesson(lesson, data.chunks) : [];
  const verifiedSources = lesson ? verifiedSourcesForLesson(lesson, data.chunks) : [];
  const subjectInfo = SUBJECTS.find((item) => item.id === subject);

  function changeSelection(type, value) {
    if (type === 'book') { setSelectedBookId(value); setSelectedLessonId(''); }
    else if (type === 'lesson') setSelectedLessonId(value);
  }
  function resetHome() { setGrade(11); setSubject('toan'); setSelectedBookId('toan11_tap1'); setSelectedLessonId('toan11_tap1-bai-01'); setView('lesson'); }
  function changeGrade(value) { setGrade(value); setSelectedBookId(''); setSelectedLessonId(''); setView('lesson'); }
  function changeSubject(value) { setSubject(value); setSelectedBookId(''); setSelectedLessonId(''); setView('lesson'); }

  return <div className="app-shell">
    <TopBar grade={grade} setGrade={changeGrade} subject={subject} setSubject={changeSubject} onHome={resetHome}/>
    <main className="page-wrap">
      <aside className="sidebar">
        <div className="side-label">KHÔNG GIAN HỌC</div>
        <button className="nav-item active" onClick={() => setView('lesson')}><Icon>⌂</Icon> Bài học</button>
        <button className="nav-item" onClick={() => setView('sources')}><Icon>▤</Icon> Nguồn sách & OCR</button>
        <div className="side-divider"/>
        <div className="side-tip"><span>✦</span><b>Học chủ động</b><p>Đọc lời dẫn, thử suy nghĩ, rồi mới nhờ gia sư mở rộng.</p></div>
        <div className="side-foot"><span className="tiny-dot"/> Bộ sách Kết nối tri thức</div>
      </aside>
      <div className="main-column">
        <div className="breadcrumb"><span>Trang chủ</span><b>/</b><span>Lớp {grade}</span><b>/</b><span>{subjectInfo?.label}</span><b>/</b><strong>{lesson?.lessonTitle ?? 'Chọn bài học'}</strong></div>
        <section className="hero">
          <div className="hero-copy"><span className="eyebrow"><i/> GIA SƯ AI · THEO SÁCH GIÁO KHOA</span><h1>Học để hiểu,<br/><em>không chỉ để nhớ.</em></h1><p>Chọn môn, chương và bài. EduMind mở đầu bằng lời dẫn đã chuẩn bị theo sách; gia sư AI chỉ tiếp lời khi bạn cần.</p>
            <div className="hero-meta"><span><Icon>◷</Icon> Bài học ngắn, có tương tác</span><span><Icon>▣</Icon> Dẫn nguồn theo trang</span></div>
          </div>
          <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="book-illustration"><span>∑</span><i>✦</i></div><span className="float-tag tag-one">Gợi mở tư duy</span><span className="float-tag tag-two">Bám sát SGK</span></div>
        </section>
        <LessonPicker lessons={data.lessons.filter((item) => item.grade === grade && item.subject === subject)} selectedId={lesson?.id ?? ''} onSelect={changeSelection} book={currentBook} books={availableBooks}/>
        {loadError && <div className="notice error">{loadError}</div>}
        {view === 'sources' ? <section className="lesson-card"><div className="lesson-head"><span className="lesson-number">OCR</span><div><h2>Nguồn sách và trạng thái OCR</h2><p>PDF của lựa chọn hiện tại: {availableBooks.map((book) => book.pdf).join(', ') || 'Chưa có sách cho lựa chọn này'}.</p></div></div><SourceList sources={sources} lesson={lesson}/><p className="small-note">Các đoạn này được OCR từ ảnh scan ở 300 DPI. Chưa có đoạn nào được xác nhận thủ công; cần soát lỗi tiếng Việt, công thức, hình và số trang trước khi dùng làm căn cứ chuẩn hoặc gửi cho gia sư AI.</p></section> : lesson ? <>
          <section className="lesson-card">
            <div className="lesson-head"><span className="lesson-number">{String(lesson.lessonNumber).padStart(2, '0')}</span><div><div className="lesson-tags"><span>{subjectInfo?.label} · Lớp {grade}</span><span className="draft-tag">{lesson.sourceAvailability === 'missing' ? 'THIẾU TRANG SÁCH' : lesson.sourceAvailability === 'partial' ? 'PDF BỊ CẮT · NGUỒN MỘT PHẦN' : 'LỜI DẪN CỐ ĐỊNH · CẦN SOÁT SGK'}</span></div><h2>{lesson.lessonTitle}</h2><p>{lesson.chapterTitle} <span>·</span> {lesson.duration}</p></div><button className="bookmark" aria-label="Đánh dấu bài học">☆</button></div>
            <div className={`notice ${lesson.sourceAvailability === 'missing' ? 'error' : 'draft-notice'}`}>{lesson.sourceNotice}</div>
            <div className="lead-box"><span className="quote-mark">“</span><div><span className="mini-heading">CÙNG BẮT ĐẦU BẰNG MỘT CÂU HỎI</span><p>{lesson.lead}</p></div></div>
            <div className="content-grid"><div className="lesson-text"><h3><span className="heading-star">✦</span> Lần theo ý tưởng</h3><p>{lesson.coreIdea}</p><div className="steps">{lesson.steps.map((step, index) => <article className="step" key={step.title}><span className="step-index">0{index + 1}</span><div><b>{step.title}</b><p>{step.text}</p></div></article>)}</div><div className="reflect-box"><b>Thử nghĩ thêm</b><p>{lesson.interactive?.prompt ?? 'Hãy thử tự diễn đạt lại ý chính của bài bằng lời của bạn.'}</p></div></div>{lesson.interactive?.type === 'unit-circle' ? <UnitCircle prompt={lesson.interactive.prompt}/> : <div className="simulation-placeholder"><span>✦</span><b>Góc tương tác của bài</b><p>Mô phỏng sẽ được ghép theo nội dung chương và nguồn sách đã kiểm chứng.</p></div>}</div>
            <SourceList sources={sources} lesson={lesson}/>
          </section>
          <TutorFollowup lesson={lesson} sources={sources} verifiedSources={verifiedSources}/>
        </> : <section className="empty-state"><div className="empty-illustration">▤</div><span className="eyebrow">ĐANG TẢI HỌC LIỆU</span><h2>Chọn một cuốn sách để bắt đầu</h2><p>EduMind có lời dẫn cố định cho các bài Toán, Vật lí và Hóa học lớp 10–12. Một số PDF bị thiếu trang; tình trạng nguồn được ghi ngay trong từng bài.</p><div className="empty-row"><span>300 DPI · OCR tiếng Việt</span><span>242 bài trong mục lục</span><span>AI chờ nguồn đã xác minh</span></div></section>}
        <footer className="footer">EduMind <span>·</span> Học hiểu từ gốc, từng bước một.</footer>
      </div>
    </main>
  </div>;
}
