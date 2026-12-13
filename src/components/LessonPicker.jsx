export default function LessonPicker({ lessons, selectedId, onSelect, book, books }) {
  const lessonList = lessons.filter((lesson) => lesson.bookId === book?.id);
  const chapters = [...new Map(lessonList.map((lesson) => [lesson.chapterId, lesson.chapterTitle])).entries()];
  const selected = lessonList.find((lesson) => lesson.id === selectedId);
  return <section className="picker-card">
    <div className="section-kicker">LỘ TRÌNH CỦA BẠN <span>01 — 04</span></div>
    <div className="picker-grid">
      <label>Sách giáo khoa<select value={book?.id ?? ''} onChange={(event) => onSelect('book', event.target.value)}>{books.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <label>Chương<select disabled={!chapters.length} value={selected?.chapterId ?? ''} onChange={(event) => { const lesson = lessonList.find((item) => item.chapterId === event.target.value); if (lesson) onSelect('lesson', lesson.id); }}><option value="">{chapters.length ? 'Chọn chương' : 'Chưa có mục lục OCR'}</option>{chapters.map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select></label>
      <label>Bài học<select disabled={!lessonList.length} value={selectedId ?? ''} onChange={(event) => onSelect('lesson', event.target.value)}><option value="">{lessonList.length ? 'Chọn bài học' : 'Chưa có bài đã biên soạn'}</option>{lessonList.map((item) => <option key={item.id} value={item.id}>{item.lessonTitle}</option>)}</select></label>
    </div>
  </section>;
}
