export default function SourceList({ sources, lesson, demo = false }) {
  if (!sources.length) return <div className={`source-empty ${demo ? 'demo' : ''}`}>
    <span className="source-icon">⌕</span><div><b>{lesson?.sourceAvailability === 'missing' ? 'PDF hiện thiếu trang của bài này' : demo ? 'Bài minh họa, chưa đối chiếu sách' : 'Chưa có trích đoạn OCR được gắn'}</b><p>{lesson?.sourceNotice ?? (demo ? 'Cần gắn chunk OCR đã đối chiếu để mở khóa gia sư AI.' : 'Cần rà soát OCR, sau đó gắn chunk sách đúng bài.')}</p></div>
  </div>;
  return <div className="source-list"><div className="source-title">TRÍCH ĐOẠN OCR · CHƯA ĐỐI CHIẾU ẢNH SCAN</div>{sources.map((source) => <article className="source-item" id={`source-${source.chunkId}`} key={source.chunkId}><span className="page-badge">PDF tr. {source.pdfPage ?? '?'}</span><div><b>{source.chapterTitle ?? source.bookTitle ?? source.bookId}</b><p>{source.text}</p><small>{source.chunkId} · OCR {source.ocrConfidence ?? '—'}% · cần rà soát</small></div></article>)}</div>;
}
