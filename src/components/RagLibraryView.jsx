import React, { useEffect, useMemo, useState } from 'react';
import { SUBJECT_META } from '../data/appData.js';
import books from '../data/books.json';
import { citationForSource, sanitizeOcrText, verifiedSourcesForLesson } from '../lib/rag.js';
import { MathContent } from './MathContent.jsx';

const Icon = ({ children, className = '' }) => (
  <span className={`material-symbols-outlined ${className}`.trim()} aria-hidden="true">
    {children}
  </span>
);

const REPORT_STORAGE_KEY = 'edumind_ocr_issue_reports';
const normalizeSearch = (value = '') => String(value)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd')
  .toLocaleLowerCase('vi')
  .trim();

const sectionHeading = /^(?:(?:I{1,3}|IV|V?I{0,3})\.\s|(?:\d+(?:\.\d+)*|[a-z])[.)]\s|MỤC TIÊU\b|KHỞI ĐỘNG\b|LUYỆN TẬP\b|VẬN DỤNG\b|TÌM HIỂU\b|HOẠT ĐỘNG\b|VÍ DỤ\b|CÂU HỎI\b|BÀI TẬP\b|GHI NHỚ\b|EM CÓ BIẾT\b|KẾT NỐI\b|MỞ ĐẦU\b|KẾT LUẬN\b|NHẬN XÉT\b)/i;

function formatOcrParagraphs(value = '') {
  const paragraphs = [];
  let current = '';
  const flush = () => {
    if (current) paragraphs.push(current.trim());
    current = '';
  };
  sanitizeOcrText(value).split('\n').forEach((rawLine) => {
    const line = rawLine.trim().replace(/[ \t]{2,}/g, ' ');
    if (!line) {
      flush();
      return;
    }
    if (sectionHeading.test(line)) {
      flush();
      paragraphs.push(line);
      return;
    }
    current = current ? `${current} ${line}` : line;
    if (current.length > 420 || (current.length > 90 && /[.!?;:]$/.test(line))) flush();
  });
  flush();
  return paragraphs;
}

function excerptCount(lesson) {
  return lesson.sources.filter((source) => source.sourceType !== 'curated-summary').length;
}

function readReportedChunks() {
  try {
    const raw = localStorage.getItem(REPORT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function RagLibraryView({ status, lessons = [], chunks = [], subject: currentSubject = 'toan', grade: currentGrade = '10' }) {
  const [subject, setSubject] = useState(currentSubject);
  const [grade, setGrade] = useState(String(currentGrade));
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [reportedChunks, setReportedChunks] = useState(() => readReportedChunks());

  const catalog = useMemo(() => (lessons || []).map((lesson) => ({
    ...lesson,
    sources: verifiedSourcesForLesson(lesson, chunks),
  })).filter((lesson) => lesson.sources.length > 0), [lessons, chunks]);

  const subjects = useMemo(() => [...new Set(catalog.map((lesson) => lesson.subject))], [catalog]);
  const grades = useMemo(() => [...new Set(catalog.filter((lesson) => lesson.subject === subject).map((lesson) => String(lesson.grade)))].sort(), [catalog, subject]);

  const visibleLessons = useMemo(() => {
    const needle = normalizeSearch(query);
    return catalog.filter((lesson) => {
      if (lesson.subject !== subject || String(lesson.grade) !== grade) return false;
      if (!needle) return true;
      const bookTitle = books.find((book) => book.id === lesson.bookId)?.title || lesson.bookId || '';
      const searchable = normalizeSearch([
        lesson.lessonTitle,
        lesson.chapterTitle,
        bookTitle,
        ...lesson.sources.map((source) => `${source.sectionTitle || ''} ${source.text || ''}`),
      ].join(' '));
      return searchable.includes(needle);
    });
  }, [catalog, subject, grade, query]);

  const chapterGroups = useMemo(() => {
    const groups = new Map();
    visibleLessons.forEach((lesson) => {
      const groupId = `${lesson.bookId || ''}:${lesson.chapterId || lesson.chapterTitle}`;
      if (!groups.has(groupId)) {
        groups.set(groupId, {
          id: groupId,
          bookId: lesson.bookId,
          bookTitle: books.find((book) => book.id === lesson.bookId)?.title || lesson.bookId || 'SGK Kết nối tri thức',
          chapterTitle: lesson.chapterTitle || 'Chương chưa phân loại',
          lessons: [],
        });
      }
      groups.get(groupId).lessons.push(lesson);
    });
    return [...groups.values()];
  }, [visibleLessons]);

  const selectedLesson = visibleLessons.find((lesson) => lesson.id === selectedId) || visibleLessons[0] || null;
  const supportedChunkCount = useMemo(() => new Set(catalog.flatMap((lesson) => lesson.sources
    .filter((source) => source.sourceType !== 'curated-summary')
    .map((source) => source.chunkId))).size, [catalog]);
  const selectedMeta = SUBJECT_META[subject] || { name: subject, short: subject };
  const reportedIdSet = useMemo(() => new Set(reportedChunks.map((item) => item.chunkId)), [reportedChunks]);

  useEffect(() => {
    setSubject(currentSubject);
    setGrade(String(currentGrade));
    setSelectedId('');
  }, [currentSubject, currentGrade]);

  useEffect(() => {
    if (!subjects.includes(subject)) setSubject(subjects[0] || '');
  }, [subjects, subject]);

  useEffect(() => {
    if (grades.length && !grades.includes(grade)) setGrade(grades[0]);
  }, [grades, grade]);

  useEffect(() => {
    if (!visibleLessons.some((lesson) => lesson.id === selectedId)) setSelectedId(visibleLessons[0]?.id || '');
  }, [visibleLessons, selectedId]);

  useEffect(() => {
    try {
      localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(reportedChunks));
    } catch {
      /* Ignore storage quota or privacy-mode errors. */
    }
  }, [reportedChunks]);

  const toggleReportChunk = (source, lesson) => {
    setReportedChunks((current) => {
      const exists = current.some((item) => item.chunkId === source.chunkId);
      if (exists) return current.filter((item) => item.chunkId !== source.chunkId);
      return [
        {
          chunkId: source.chunkId,
          lessonId: lesson.id,
          lessonTitle: lesson.lessonTitle,
          pdfPage: source.pdfPage ?? null,
          ocrConfidence: source.ocrConfidence ?? null,
          reportedAt: new Date().toISOString(),
        },
        ...current,
      ];
    });
  };

  const exportReportedChunks = () => {
    if (!reportedChunks.length) return;
    const blob = new Blob([JSON.stringify(reportedChunks, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ocr-issue-reports.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (status === 'loading') {
    return <section className="rounded-2xl border border-outline bg-surface p-8 text-center text-on-surface-muted">Đang nạp kho học liệu theo bài…</section>;
  }
  if (status !== 'ready') {
    return (
      <section className="rounded-2xl border border-outline bg-surface p-8 text-center">
        <Icon className="text-4xl text-primary">cloud_off</Icon>
        <h1 className="mt-2 font-title text-title-lg text-on-surface">Kho học liệu chưa tải được</h1>
        <p className="mt-2 font-body text-body-sm text-on-surface-muted">Em vẫn có thể học bằng bài học và mô phỏng. Thử tải lại trang để nạp dữ liệu RAG.</p>
      </section>
    );
  }

  return (
    <section className="rag-library flex flex-col gap-5">
      <header className="rag-library-hero rounded-2xl border border-outline bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 font-label text-label-sm uppercase tracking-wide text-primary">
              <Icon>library_books</Icon> Thư viện SGK · Kết nối tri thức
            </p>
            <h1 className="mt-2 font-headline text-headline-lg text-on-surface">Kho học liệu theo từng bài</h1>
            <p className="mt-2 font-body text-body-md text-on-surface-muted">
              Tra cứu theo môn, lớp, tập sách, chương và bài. Mỗi bài chỉ hiện các đoạn được liên kết với đúng bài đó.
            </p>
          </div>
          <div className="rag-library-count rounded-xl border border-outline bg-surface-container px-4 py-3 text-right">
            <strong className="block font-mono text-2xl tabular-nums text-on-surface">{catalog.length}</strong>
            <span className="font-label text-label-sm text-on-surface-muted">bài có học liệu</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rag-library-stat"><Icon>menu_book</Icon><span><strong>{subjects.length} môn</strong><small>Toán · Vật lí · Hóa học</small></span></div>
          <div className="rag-library-stat"><Icon>format_list_numbered</Icon><span><strong>{catalog.length} bài học</strong><small>Phân loại theo chương</small></span></div>
          <div className="rag-library-stat"><Icon>snippet_folder</Icon><span><strong>{supportedChunkCount.toLocaleString('vi-VN')} đoạn</strong><small>Đã gắn với bài tương ứng</small></span></div>
        </div>
      </header>

      <aside className="rag-library-notice rounded-xl border px-4 py-3.5" role="note">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Icon className="mt-0.5 text-xl">info</Icon>
            <div className="font-body text-body-sm leading-relaxed">
              <strong>Phạm vi hiện có:</strong> Toán, Vật lí và Hóa học lớp 10–12. EduMind tự ẩn đoạn OCR có độ tin cậy thấp hoặc dấu hiệu nhiễu. Khi một bài có đoạn bị ẩn, kho sẽ hiển thị tóm lược kiến thức đã chuẩn hóa để tránh đưa văn bản lỗi vào phần học và câu trả lời AI. Tóm lược này không phải trích dẫn nguyên văn SGK.
            </div>
          </div>
          {reportedChunks.length > 0 && (
            <button
              type="button"
              onClick={exportReportedChunks}
              className="shrink-0 rounded-full border border-outline bg-surface px-3 py-1.5 font-label text-label-sm text-on-surface hover:border-primary"
            >
              Xuất {reportedChunks.length} đoạn báo lỗi (.json)
            </button>
          )}
        </div>
      </aside>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(280px,0.82fr)_minmax(0,1.55fr)]">
        <aside className="rag-library-browser rounded-2xl border border-outline bg-surface p-4 sm:p-5">
          <label className="block font-label text-label-sm text-on-surface" htmlFor="rag-library-search">Tìm trong kho học liệu</label>
          <div className="relative mt-2">
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted">search</Icon>
            <input
              id="rag-library-search"
              type="search"
              lang="vi"
              autoComplete="off"
              spellCheck="true"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onCompositionEnd={(event) => setQuery(event.currentTarget.value)}
              placeholder="Tên bài, chương hoặc nội dung…"
              className="w-full rounded-xl border border-outline bg-surface-container py-2.5 pl-10 pr-3 font-body text-body-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="mt-4">
            <p className="mb-2 font-label text-label-sm text-on-surface-muted">Môn học</p>
            <div className="flex flex-wrap gap-2">
              {subjects.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={subject === key}
                  onClick={() => { setSubject(key); setGrade(''); setSelectedId(''); }}
                  className={`rag-filter-chip ${subject === key ? 'is-selected' : ''}`}
                >
                  {SUBJECT_META[key]?.short || key}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 font-label text-label-sm text-on-surface-muted">Khối lớp</p>
            <div className="grid grid-cols-3 gap-2">
              {grades.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={grade === item}
                  onClick={() => { setGrade(item); setSelectedId(''); }}
                  className={`rag-filter-chip justify-center ${grade === item ? 'is-selected' : ''}`}
                >
                  Lớp {item}
                </button>
              ))}
            </div>
          </div>

          <div className="rag-library-results mt-5 flex flex-col gap-4" aria-label={`${selectedMeta.name} lớp ${grade}`}>
            {chapterGroups.length ? chapterGroups.map((group) => (
              <section key={group.id} className="rag-library-chapter">
                <p className="font-label text-[11px] font-semibold uppercase tracking-wide text-on-surface-muted">{group.bookTitle}</p>
                <h2 className="mt-1 font-title text-title-sm text-on-surface">{group.chapterTitle}</h2>
                <div className="mt-2 flex flex-col gap-1">
                  {group.lessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      type="button"
                      aria-pressed={selectedLesson?.id === lesson.id}
                      onClick={() => setSelectedId(lesson.id)}
                      className={`rag-library-lesson ${selectedLesson?.id === lesson.id ? 'is-selected' : ''}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{lesson.lessonTitle}</span>
                        <small>{excerptCount(lesson)} đoạn trích{lesson.sources.some((source) => source.sourceType === 'curated-summary') ? ' · có tóm lược' : ''}</small>
                      </span>
                      <Icon className="shrink-0">chevron_right</Icon>
                    </button>
                  ))}
                </div>
              </section>
            )) : (
              <div className="rounded-xl bg-surface-container p-5 text-center font-body text-body-sm text-on-surface-muted">
                Không có bài nào khớp bộ lọc. Thử từ khóa khác.
              </div>
            )}
          </div>
        </aside>

        <article className="rag-library-detail rounded-2xl border border-outline bg-surface p-4 sm:p-6">
          {selectedLesson ? (
            <>
              <header className="border-b border-outline pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-subject-container px-3 py-1 font-label text-label-sm text-on-subject-container">
                    {selectedMeta.short} {selectedLesson.grade} · KNTT
                  </span>
                  <span className="rounded-full bg-success-container px-3 py-1 font-label text-label-sm text-on-success-container">
                    {excerptCount(selectedLesson)} đoạn trích
                  </span>
                  {selectedLesson.sources.some((source) => source.sourceType === 'curated-summary') && (
                    <span className="rounded-full border border-outline bg-surface-container px-3 py-1 font-label text-label-sm text-on-surface-muted">
                      Có tóm lược chuẩn hóa
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-headline text-headline-md text-on-surface">{selectedLesson.lessonTitle}</h2>
                <p className="mt-1 font-body text-body-sm text-on-surface-muted">
                  {selectedLesson.chapterTitle} · {books.find((book) => book.id === selectedLesson.bookId)?.title || selectedLesson.bookId}
                </p>
              </header>

              <div className="mt-4 flex flex-col gap-3">
                {selectedLesson.sources.map((source, index) => {
                  const isCuratedSummary = source.sourceType === 'curated-summary';
                  const isLowConfidence = !isCuratedSummary && typeof source.ocrConfidence === 'number' && source.ocrConfidence < 90;
                  const isReported = reportedIdSet.has(source.chunkId);
                  return (
                    <details key={source.chunkId} className="rag-library-source" open={index === 0}>
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-label text-label-sm font-semibold text-on-surface">
                              {source.sectionTitle || `Đoạn trích ${index + 1}`}
                            </span>
                            {isCuratedSummary && (
                              <span className="rounded-full bg-primary-container px-2 py-0.5 font-label text-[11px] text-on-primary-container">
                                Tóm lược, không phải trích đoạn SGK
                              </span>
                            )}
                            {isLowConfidence && (
                              <span className="rounded-full border border-outline bg-surface-container px-2 py-0.5 font-label text-[11px] text-on-surface-muted">
                                OCR cần đối soát
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block font-body text-[11px] text-on-surface-muted">
                            {citationForSource(source)}{source.chapterTitle ? ` · ${source.chapterTitle}` : ''}
                          </span>
                        </span>
                        <Icon className="shrink-0 text-on-surface-muted">expand_more</Icon>
                      </summary>
                      <MathContent className="rag-library-source-text mt-3 font-body text-on-surface">
                        {formatOcrParagraphs(source.text).map((paragraph, paragraphIndex) => (
                          <p key={`${source.chunkId}-p${paragraphIndex}`}>{paragraph}</p>
                        ))}
                      </MathContent>
                      {isCuratedSummary ? (
                        <p className="mt-3 border-t border-outline/60 pt-2 font-body text-[11px] leading-relaxed text-on-surface-muted">
                          {source.omittedSourceCount || source.missingSourceCount
                            ? 'Một số đoạn OCR của bài này đã được ẩn vì chất lượng chữ hoặc công thức chưa đủ tin cậy. Nội dung trên được lấy từ tóm lược đã chuẩn hóa của bài.'
                            : 'Bài này chưa có đoạn trích đủ tin cậy; nội dung trên là tóm lược đã chuẩn hóa của EduMind.'}
                        </p>
                      ) : (
                        <div className="mt-3 flex items-center justify-end border-t border-outline/60 pt-2">
                          <button
                            type="button"
                            onClick={() => toggleReportChunk(source, selectedLesson)}
                            className={`rounded-full border px-2.5 py-1 font-label text-[11px] ${
                              isReported
                                ? 'border-primary bg-primary text-white'
                                : 'border-outline bg-surface text-on-surface-muted hover:border-primary hover:text-on-surface'
                            }`}
                          >
                            {isReported ? 'Đã báo lỗi' : 'Báo lỗi chữ'}
                          </button>
                        </div>
                      )}
                    </details>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <Icon className="text-4xl text-on-surface-muted">menu_book</Icon>
              <h2 className="mt-2 font-title text-title-md text-on-surface">Chọn một bài học</h2>
              <p className="mt-1 max-w-sm font-body text-body-sm text-on-surface-muted">
                Danh sách bên trái sẽ mở các đoạn học liệu đã gắn với đúng chương và bài.
              </p>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
