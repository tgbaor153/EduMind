import React, { useState, useEffect } from 'react';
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

export default function LessonLeadSection({
  ragLesson,
  fallbackContent,
  onUnderstood,
  onNeedHelp,
}) {
  const [understoodState, setUnderstoodState] = useState(null);
  const [showMisconceptions, setShowMisconceptions] = useState(false);

  useEffect(() => {
    setUnderstoodState(null);
    setShowMisconceptions(false);
  }, [ragLesson?.id]);

  if (!ragLesson) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-lg bg-surface-sidebar border border-outline p-5 flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-primary">1. Gợi mở tư duy</h3>
          <MathContent className="text-sm leading-relaxed">{fallbackContent?.socratic || ''}</MathContent>
        </section>
        <section className="rounded-lg bg-subject-container/50 border border-outline p-5 flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-primary">2. Bản chất cốt lõi</h3>
          <MathContent className="text-sm leading-relaxed">{fallbackContent?.core || ''}</MathContent>
        </section>
      </div>
    );
  }

  const { hook, body } = splitLeadHook(ragLesson.lead);
  const steps = Array.isArray(ragLesson.steps) ? ragLesson.steps : [];
  const misconceptions = Array.isArray(ragLesson.misconceptions) ? ragLesson.misconceptions : [];
  const sim = ragLesson.simulation;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-lg bg-surface-sidebar border border-outline p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-primary">1. Gợi mở tư duy</h3>
              {ragLesson.sourceAvailability === 'available' && (
                <span className="text-xs font-medium text-primary bg-primary-container px-2 py-0.5 rounded-full">
                  Chuẩn SGK
                </span>
              )}
            </div>

            {hook && (
              <p className="text-base font-bold text-primary leading-snug">
                {hook}
              </p>
            )}
            <MathContent className="text-sm leading-relaxed">{body}</MathContent>

            {ragLesson.realWorldExample && (
              <div className="mt-1 rounded-lg bg-surface-container border border-outline p-3 flex flex-col gap-1">
                <span className="text-xs font-semibold text-primary">Ví dụ thực tế</span>
                <MathContent className="text-sm leading-relaxed">{ragLesson.realWorldExample}</MathContent>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-outline flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs opacity-75">Em đã nắm được ý mở đầu?</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setUnderstoodState('yes');
                  if (typeof onUnderstood === 'function') onUnderstood();
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                  understoodState === 'yes'
                    ? 'bg-success text-white border-success'
                    : 'bg-surface-container border-outline hover:opacity-90'
                }`}
              >
                {understoodState === 'yes' ? 'Đã hiểu (+5%)' : 'Hiểu'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUnderstoodState('no');
                  if (typeof onNeedHelp === 'function') {
                    onNeedHelp(
                      `Em chưa hiểu rõ phần mở đầu bài "${ragLesson.lessonTitle}". Hãy giải thích lại thật dễ hiểu từ ví dụ thực tế của bài này.`
                    );
                  }
                }}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-primary text-white hover:opacity-90 transition"
              >
                Không hiểu
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-lg bg-subject-container/50 border border-outline p-5 flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-primary">2. Bản chất cốt lõi</h3>
          <MathContent className="text-sm leading-relaxed">{ragLesson.coreIdea || ''}</MathContent>

          {ragLesson.interactive?.prompt && (
            <div className="mt-auto pt-2">
              <div className="rounded-lg bg-surface-container border border-outline p-3 flex flex-col gap-1">
                <span className="text-xs font-semibold text-primary">Thử tự trả lời</span>
                <MathContent className="text-sm leading-relaxed">{ragLesson.interactive.prompt}</MathContent>
              </div>
            </div>
          )}
        </section>
      </div>

      {steps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-surface-sidebar border border-outline p-4 flex flex-col gap-1.5"
            >
              <h4 className="text-xs font-semibold text-primary">
                Bước {idx + 1}: {step.title}
              </h4>
              <MathContent className="text-sm leading-relaxed">{step.text}</MathContent>
            </div>
          ))}
        </div>
      )}

      {misconceptions.length > 0 && (
        <div className="rounded-lg bg-surface-container border border-outline px-4 py-3">
          <button
            type="button"
            onClick={() => setShowMisconceptions((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-semibold text-primary"
          >
            <span>Lưu ý {misconceptions.length} lỗi sai dễ gặp</span>
            <span>{showMisconceptions ? 'Thu gọn' : 'Xem chi tiết'}</span>
          </button>
          {showMisconceptions && (
            <ul className="mt-2 pl-4 list-disc flex flex-col gap-1 text-sm leading-relaxed">
              {misconceptions.map((item, idx) => (
                <li key={idx}>
                  <MathContent>{item}</MathContent>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {sim && (
        <div className="rounded-lg bg-surface-sidebar border border-outline px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-primary">{sim.title}</span>
          <span className="text-xs opacity-75">
            {sim.enabled ? 'Mô phỏng sẵn sàng' : 'Sắp tích hợp mô phỏng'}
          </span>
        </div>
      )}
    </div>
  );
}
