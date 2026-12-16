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

function InteractiveRealWorldCard({ ragLesson }) {
  const [level, setLevel] = useState(50);
  const [pulse, setPulse] = useState(false);
  const simKey = ragLesson?.simulation?.simKey || 'none';
  const subject = ragLesson?.subject || 'toan';

  useEffect(() => {
    setLevel(50);
    setPulse(false);
  }, [ragLesson?.id]);

  const handlePointerMove = (e) => {
    if (pulse) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const pct = Math.max(5, Math.min(95, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    setLevel(pct);
  };

  const getDynamicHint = () => {
    if (subject === 'ly') {
      if (simKey === 'circuit-ohm') return `Mức tải ${level}% · Dòng điện và công suất tỏa nhiệt tăng theo mức điều chỉnh.`;
      if (simKey === 'thermo-gas') return `Nhiệt độ tương đối ${level}% · Các phân tử khí va chạm mạnh hơn làm áp suất tăng.`;
      return `Mức biến thiên ${level}% · Quỹ đạo / dao động thay đổi trực tiếp theo tham số thực tế.`;
    }
    if (subject === 'hoa') {
      if (simKey === 'ph-titration') {
        const ph = (1 + (level / 100) * 13).toFixed(1);
        return `pH ≈ ${ph} · ${ph < 6.5 ? 'Môi trường Acid (chua)' : ph > 7.5 ? 'Môi trường Base (kiềm)' : 'Trung tính cân bằng'}.`;
      }
      if (simKey === 'atom-orbitals') return `Mức năng lượng ${level}% · Electron lớp ngoài quyết định khả năng tạo liên kết.`;
      return `Tốc độ / Nhiệt độ ${level}% · Tần suất va chạm hiệu quả giữa các phân tử thay đổi.`;
    }
    if (simKey === 'none') {
      return `Góc nhìn phân tích ${level}% · Thử đối chiếu điều kiện đúng/sai hoặc không gian mẫu trong tình huống.`;
    }
    return `Tham số mô hình ${level}% · Đường biểu diễn thực tiễn dịch chuyển theo dữ liệu đầu vào.`;
  };

  const renderBackdropSvg = () => {
    if (subject === 'ly') {
      const wavePts = Array.from({ length: 24 }, (_, i) => {
        const x = i * 18;
        const amp = 10 + (level / 100) * 26;
        const y = 65 + Math.sin(i * 0.45 + level * 0.08) * amp;
        return `${x},${y.toFixed(1)}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 400 130" preserveAspectRatio="none" className="w-full h-full">
          <polyline fill="none" stroke="currentColor" strokeWidth="3" strokeOpacity="0.16" points={wavePts} />
          <circle cx={40 + level * 3.1} cy={65 - (level - 50) * 0.45} r="14" fill="currentColor" fillOpacity="0.12" />
        </svg>
      );
    }

    if (subject === 'hoa') {
      const hueColor = level < 40 ? '#ef4444' : level > 65 ? '#3b82f6' : '#10b981';
      return (
        <svg viewBox="0 0 400 130" preserveAspectRatio="none" className="w-full h-full">
          <circle cx={60 + level * 2.6} cy="65" r={22 + level * 0.25} fill={hueColor} fillOpacity="0.13" />
          <circle cx={320 - level * 1.8} cy="45" r="18" fill={hueColor} fillOpacity="0.1" />
          <circle cx={210} cy={95 - level * 0.4} r="12" fill={hueColor} fillOpacity="0.14" />
        </svg>
      );
    }

    const pts = Array.from({ length: 14 }, (_, i) => {
      const x = i * 31;
      const y = 105 - Math.pow(i / 13, 1.3) * (35 + level * 0.55);
      return `${x},${y.toFixed(1)}`;
    }).join(' ');
    return (
      <svg viewBox="0 0 400 130" preserveAspectRatio="none" className="w-full h-full">
        <polyline fill="none" stroke="currentColor" strokeWidth="3" strokeOpacity="0.15" points={pts} />
        <circle cx={40 + level * 3.2} cy={100 - level * 0.65} r="16" fill="currentColor" fillOpacity="0.11" />
      </svg>
    );
  };

  return (
    <div
      onMouseMove={handlePointerMove}
      onClick={() => setPulse((p) => !p)}
      className="relative overflow-hidden rounded-xl bg-subject-container/40 border-l-4 border-primary p-4 sm:p-5 flex flex-col gap-3 cursor-pointer transition hover:border-primary"
      title="Rê chuột hoặc kéo thanh trượt để tương tác ví dụ thực tế"
    >
      {/* Nền đồ họa động tương tác phía sau */}
      <div className="pointer-events-none absolute inset-0 text-primary">
        {renderBackdropSvg()}
      </div>

      <div className="relative z-10 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-primary">
            Ví dụ thực tế minh họa · Tương tác trực tiếp
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-surface/80 border border-outline">
            {pulse ? 'Đang khóa góc nhìn' : 'Rê chuột hoặc kéo thanh'}
          </span>
        </div>

        <MathContent className="text-sm sm:text-base leading-relaxed">
          {ragLesson.realWorldExample}
        </MathContent>

        <div className="mt-1 pt-2 border-t border-outline/60 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <input
            type="range"
            min="5"
            max="95"
            value={level}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full sm:w-40 accent-primary"
            aria-label="Điều chỉnh tham số ví dụ thực tế"
          />
          <span className="text-xs font-medium text-primary">
            {getDynamicHint()}
          </span>
        </div>
      </div>
    </div>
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
          <InteractiveRealWorldCard ragLesson={ragLesson} />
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
