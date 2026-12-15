import React, { useState, useEffect, useRef } from 'react';
import { MathContent } from './MathContent';

function splitLeadHook(leadText = '') {
  const trimmed = String(leadText || '').trim();
  if (!trimmed) return { hook: '', body: '' };

  const match = trimmed.match(
    /^([^a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]{4,}[!?:.])\s*(.*)$/s
  );
  if (match && match[2]) {
    return { hook: match[1].trim(), body: match[2].trim() };
  }
  return { hook: '', body: trimmed };
}

function AnimatedHook({ text }) {
  if (!text) return null;
  const words = text.split(/\s+/);
  return (
    <h2 className="text-lg sm:text-2xl font-bold text-primary leading-snug flex flex-wrap gap-x-1.5 gap-y-1">
      {words.map((word, idx) => (
        <span
          key={`${text}-${idx}`}
          className="ed-word-jump inline-block"
          style={{ animationDelay: `${idx * 45}ms` }}
        >
          {word}
        </span>
      ))}
    </h2>
  );
}

function RealWorldMiniVisual({ subject }) {
  if (subject === 'ly') {
    return (
      <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0 rounded-lg bg-surface border border-outline p-1">
        <line x1="10" y1="54" x2="110" y2="54" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
        <path d="M15,52 Q60,8 105,52" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeDasharray="4 3" />
        <circle cx="60" cy="30" r="6" fill="#f59e0b" />
        <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="8">Ứng dụng thực tế</text>
      </svg>
    );
  }
  if (subject === 'hoa') {
    return (
      <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0 rounded-lg bg-surface border border-outline p-1">
        <rect x="28" y="14" width="24" height="40" rx="5" fill="#38bdf8" fillOpacity="0.3" stroke="#0284c7" strokeWidth="1.5" />
        <rect x="68" y="14" width="24" height="40" rx="5" fill="#f59e0b" fillOpacity="0.3" stroke="#d97706" strokeWidth="1.5" />
        <path d="M54 34 L66 34" stroke="currentColor" strokeWidth="2" />
        <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="8">Phản ứng đời sống</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0 rounded-lg bg-surface border border-outline p-1">
      <polyline points="14,52 38,38 62,44 86,20 106,14" fill="none" stroke="#2563eb" strokeWidth="2.5" />
      <circle cx="86" cy="20" r="4" fill="#16a34a" />
      <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="8">Mô hình thực tiễn</text>
    </svg>
  );
}

export default function LessonLeadSection({
  ragLesson,
  fallbackContent,
  onUnderstood,
  onNeedHelp,
}) {
  const [understoodState, setUnderstoodState] = useState(null);
  const [showMisconceptions, setShowMisconceptions] = useState(false);
  const [visibleSections, setVisibleSections] = useState({ lead: true, core: true });
  const leadRef = useRef(null);
  const coreRef = useRef(null);

  useEffect(() => {
    setUnderstoodState(null);
    setShowMisconceptions(false);
  }, [ragLesson?.id]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const key = entry.target.getAttribute('data-reveal');
            if (key) setVisibleSections((prev) => ({ ...prev, [key]: true }));
          }
        });
      },
      { threshold: 0.15 }
    );
    if (leadRef.current) observer.observe(leadRef.current);
    if (coreRef.current) observer.observe(coreRef.current);
    return () => observer.disconnect();
  }, [ragLesson?.id]);

  if (!ragLesson) {
    return (
      <div className="flex flex-col gap-5">
        <section
          id="section-lead"
          ref={leadRef}
          data-reveal="lead"
          className={`scroll-mt-4 rounded-xl bg-surface-sidebar border-2 border-primary/40 p-5 sm:p-6 flex flex-col gap-2.5 ${visibleSections.lead ? 'ed-reveal-in' : ''}`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            1. Khởi động tư duy
          </span>
          <MathContent className="text-base leading-relaxed">{fallbackContent?.socratic || ''}</MathContent>
        </section>

        <section
          id="section-core"
          ref={coreRef}
          data-reveal="core"
          className={`scroll-mt-4 rounded-xl bg-surface border border-outline p-5 sm:p-6 flex flex-col gap-3 ${visibleSections.core ? 'ed-reveal-in' : ''}`}
        >
          <h3 className="text-base font-bold text-primary">2. Trọng tâm bài học</h3>
          <MathContent className="text-sm sm:text-base leading-relaxed">{fallbackContent?.core || ''}</MathContent>
        </section>

        <div className="rounded-xl bg-surface-container border border-outline p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium">Em đã nắm được nội dung bài này chưa?</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setUnderstoodState('yes');
                if (typeof onUnderstood === 'function') onUnderstood();
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
                understoodState === 'yes'
                  ? 'bg-success text-white border-success'
                  : 'bg-surface border-outline hover:opacity-90'
              }`}
            >
              {understoodState === 'yes' ? 'Đã hiểu (+5%)' : 'Hiểu'}
            </button>
            <button
              type="button"
              onClick={() => {
                setUnderstoodState('no');
                if (typeof onNeedHelp === 'function') onNeedHelp();
              }}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-primary text-white hover:opacity-90 transition"
            >
              Chưa hiểu
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { hook, body } = splitLeadHook(ragLesson.lead);
  const misconceptions = Array.isArray(ragLesson.misconceptions) ? ragLesson.misconceptions : [];

  return (
    <div className="flex flex-col gap-5">
      {/* 1. TRÊN CÙNG: Khởi động tư duy + hiệu ứng nhảy chữ sinh động */}
      <section
        id="section-lead"
        ref={leadRef}
        data-reveal="lead"
        className={`scroll-mt-4 rounded-xl bg-surface-sidebar border-2 border-primary/45 p-5 sm:p-7 flex flex-col gap-3 ${visibleSections.lead ? 'ed-reveal-in' : ''}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            1. Khởi động tư duy
          </span>
          {ragLesson.sourceAvailability === 'available' && (
            <span className="text-xs font-medium text-primary bg-primary-container px-2.5 py-0.5 rounded-full">
              Chuẩn SGK
            </span>
          )}
        </div>

        <AnimatedHook text={hook} />
        <MathContent className="text-base leading-relaxed">{body}</MathContent>
      </section>

      {/* 2. Ở GIỮA: Trọng tâm bài học + Ví dụ thực tế minh họa sinh động */}
      <section
        id="section-core"
        ref={coreRef}
        data-reveal="core"
        className={`scroll-mt-4 rounded-xl bg-surface border border-outline p-5 sm:p-7 flex flex-col gap-5 ${visibleSections.core ? 'ed-reveal-in' : ''}`}
      >
        <div className="flex flex-col gap-2">
          <h3 className="text-base sm:text-lg font-bold text-primary">
            2. Trọng tâm cần nhớ
          </h3>
          <MathContent className="text-sm sm:text-base leading-relaxed">
            {ragLesson.coreIdea || ''}
          </MathContent>
        </div>

        {ragLesson.realWorldExample && (
          <div className="rounded-xl bg-subject-container/40 border-l-4 border-primary p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4">
            <RealWorldMiniVisual subject={ragLesson.subject} />
            <div className="flex flex-col gap-1.5 min-w-0">
              <span className="text-xs font-bold uppercase tracking-wide text-primary">
                Ví dụ thực tế minh họa
              </span>
              <MathContent className="text-sm sm:text-base leading-relaxed">
                {ragLesson.realWorldExample}
              </MathContent>
            </div>
          </div>
        )}

        {ragLesson.interactive?.prompt && (
          <div className="rounded-xl bg-surface-container border border-outline p-4 flex flex-col gap-1">
            <span className="text-xs font-bold uppercase tracking-wide text-primary">
              Thử tự trả lời nhanh
            </span>
            <MathContent className="text-sm sm:text-base leading-relaxed">
              {ragLesson.interactive.prompt}
            </MathContent>
          </div>
        )}

        {misconceptions.length > 0 && (
          <div className="rounded-lg bg-surface-sidebar border border-outline px-4 py-3">
            <button
              type="button"
              onClick={() => setShowMisconceptions((v) => !v)}
              className="w-full flex items-center justify-between text-xs sm:text-sm font-semibold text-primary"
            >
              <span>Lưu ý {misconceptions.length} lỗi sai dễ gặp</span>
              <span>{showMisconceptions ? 'Thu gọn' : 'Xem chi tiết'}</span>
            </button>
            {showMisconceptions && (
              <ul className="mt-2.5 pl-5 list-disc flex flex-col gap-1.5 text-sm leading-relaxed">
                {misconceptions.map((item, idx) => (
                  <li key={idx}>
                    <MathContent>{item}</MathContent>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* 3. DƯỚI CÙNG: Nút Hiểu / Chưa hiểu */}
      <div className="rounded-xl bg-surface-container border border-outline p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium">Em đã hiểu rõ nội dung bài này chưa?</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setUnderstoodState('yes');
              if (typeof onUnderstood === 'function') onUnderstood();
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
              understoodState === 'yes'
                ? 'bg-success text-white border-success'
                : 'bg-surface border-outline hover:opacity-90'
            }`}
          >
            {understoodState === 'yes' ? 'Đã hiểu (+5%)' : 'Hiểu'}
          </button>
          <button
            type="button"
            onClick={() => {
              setUnderstoodState('no');
              if (typeof onNeedHelp === 'function') onNeedHelp();
            }}
            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-primary text-white hover:opacity-90 transition"
          >
            Chưa hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
