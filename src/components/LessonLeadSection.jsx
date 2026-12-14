import React, { useState, useEffect } from 'react';
import { MathContent } from './MathContent';

/**
 * Tách phần Hook IN HOA ở đầu chuỗi `lead` (nếu có) để làm nổi bật.
 * Ví dụ: "99,9999% LÀ KHOẢNG TRỐNG! Một giọt nước..."
 * -> hook: "99,9999% LÀ KHOẢNG TRỐNG!", rest: "Một giọt nước..."
 */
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

export default function LessonLeadSection({
  ragLesson,
  fallbackContent,
  onUnderstood,
  onNeedHelp,
}) {
  const [understoodState, setUnderstoodState] = useState(null); // null | 'yes' | 'no'
  const [showMisconceptions, setShowMisconceptions] = useState(false);

  useEffect(() => {
    setUnderstoodState(null);
    setShowMisconceptions(false);
  }, [ragLesson?.id]);

  // Fallback cho các môn chưa có trong lesson-packages.json (ví dụ: Ngữ văn)
  if (!ragLesson) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg bg-surface-sidebar border border-outline p-5 flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-primary">1. Gợi mở tư duy</h3>
          <MathContent className="text-sm leading-relaxed" text={fallbackContent?.socratic || ''} />
        </div>
        <div className="rounded-lg bg-subject-container/50 border border-outline p-5 flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-primary">2. Bản chất cốt lõi</h3>
          <MathContent className="text-sm leading-relaxed" text={fallbackContent?.core || ''} />
        </div>
      </div>
    );
  }

  const { hook, body } = splitLeadHook(ragLesson.lead);
  const steps = Array.isArray(ragLesson.steps) ? ragLesson.steps : [];
  const misconceptions = Array.isArray(ragLesson.misconceptions) ? ragLesson.misconceptions : [];
  const sim = ragLesson.simulation;

  const handleConfirmUnderstood = () => {
    setUnderstoodState('yes');
    if (typeof onUnderstood === 'function') {
      onUnderstood();
    }
  };

  const handleRequestAiHelp = () => {
    setUnderstoodState('no');
    if (typeof onNeedHelp === 'function') {
      const prompt = `Em chưa hiểu rõ phần mở đầu bài "${ragLesson.lessonTitle}". Hãy giải thích lại thật dễ hiểu theo từng bước từ ví dụ thực tế của bài này.`;
      onNeedHelp(prompt);
    }
  };

  return (
    <div className="lesson-rag-stack">
      {/* 1. Khối Dẫn dắt mở đầu nổi bật (Hook + Lead) */}
      <section className="lesson-lead-hero" aria-label="Dẫn dắt mở đầu">
        <div className="lesson-lead-top">
          <span className="lesson-hook-badge">Gợi mở tư duy</span>
          {ragLesson.sourceAvailability === 'available' && (
            <span className="lesson-verified-chip">Chuẩn SGK · Đã xác minh</span>
          )}
        </div>

        {hook && <h2 className="lesson-hook-headline">{hook}</h2>}
        <MathContent className="lesson-lead-body" text={body} />

        {/* Ví dụ thực tế */}
        {ragLesson.realWorldExample && (
          <div className="lesson-realworld-card">
            <span className="lesson-realworld-label">Ví dụ thực tế</span>
            <MathContent className="lesson-realworld-text" text={ragLesson.realWorldExample} />
          </div>
        )}

        {/* Thanh phản hồi tiết kiệm token: Hiểu / Không hiểu */}
        <div className="lesson-understanding-bar">
          <span className="lesson-understanding-prompt">
            Em đã hình dung được ý chính mở đầu chưa?
          </span>
          <div className="lesson-understanding-actions">
            <button
              type="button"
              className={`lesson-btn-understood ${understoodState === 'yes' ? 'is-active' : ''}`}
              onClick={handleConfirmUnderstood}
            >
              {understoodState === 'yes' ? 'Đã hiểu (+5%)' : 'Hiểu rồi'}
            </button>
            <button
              type="button"
              className={`lesson-btn-need-help ${understoodState === 'no' ? 'is-active' : ''}`}
              onClick={handleRequestAiHelp}
            >
              Chưa hiểu — Hỏi gia sư AI
            </button>
          </div>
        </div>
      </section>

      {/* 2. Bản chất cốt lõi + Tự kiểm tra */}
      <section className="lesson-core-card">
        <h3 className="lesson-section-kicker">2. Bản chất cốt lõi</h3>
        <MathContent className="lesson-core-text" text={ragLesson.coreIdea || ''} />

        {ragLesson.interactive?.prompt && (
          <div className="lesson-interactive-prompt">
            <span className="lesson-interactive-tag">Thử tự trả lời</span>
            <MathContent className="lesson-interactive-text" text={ragLesson.interactive.prompt} />
          </div>
        )}
      </section>

      {/* 3. Lộ trình 3 bước khám phá */}
      {steps.length > 0 && (
        <section className="lesson-steps-grid" aria-label="Các bước tiếp cận">
          {steps.map((step, idx) => (
            <div key={idx} className="lesson-step-card">
              <div className="lesson-step-header">
                <span className="lesson-step-num">{idx + 1}</span>
                <h4 className="lesson-step-title">{step.title}</h4>
              </div>
              <MathContent className="lesson-step-text" text={step.text} />
            </div>
          ))}
        </section>
      )}

      {/* 4. Lưu ý dễ nhầm lẫn (ẩn/hiện gọn) */}
      {misconceptions.length > 0 && (
        <section className="lesson-misconceptions-card">
          <button
            type="button"
            className="lesson-misconceptions-toggle"
            onClick={() => setShowMisconceptions((v) => !v)}
            aria-expanded={showMisconceptions}
          >
            <span>Lưu ý {misconceptions.length} lỗi sai dễ gặp</span>
            <span>{showMisconceptions ? 'Thu gọn' : 'Xem chi tiết'}</span>
          </button>
          {showMisconceptions && (
            <ul className="lesson-misconceptions-list">
              {misconceptions.map((item, idx) => (
                <li key={idx}>
                  <MathContent text={item} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* 5. Khung chờ tích hợp mô phỏng riêng từng bài/khối */}
      {sim && (
        <div className="lesson-sim-meta">
          <div className="lesson-sim-meta-head">
            <span className="lesson-sim-title">{sim.title}</span>
            <span className="lesson-sim-badge">
              {sim.enabled ? 'Đang hoạt động' : 'Sắp tích hợp mô phỏng'}
            </span>
          </div>
          {Array.isArray(sim.controls) && sim.controls.length > 0 && (
            <div className="lesson-sim-controls">
              {sim.controls.map((ctrl, idx) => (
                <span key={idx} className="lesson-sim-control-chip">
                  {ctrl}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
