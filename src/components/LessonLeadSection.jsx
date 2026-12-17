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
  const simKey = ragLesson?.simulation?.simKey || 'none';
  const simulation = ragLesson?.simulation;
  const modelName = simulation?.enabled === false || simKey === 'none'
    ? 'Tình huống gắn với đời sống'
    : simulation?.title || 'Mô hình tương tác của bài học';
  const goToSimulation = () => document.getElementById('lesson-simulation')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const Illustration = () => {
    const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
    if (simKey === 'logic-truth') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-indigo-600" aria-hidden="true"><rect x="17" y="12" width="146" height="66" rx="9" fill="currentColor" fillOpacity=".08"/><path d="M17 34h146m-98-22v66m49-66v66" stroke="currentColor" strokeOpacity=".36"/><text x="42" y="28" textAnchor="middle" fontSize="10" fill="currentColor">P</text><text x="91" y="28" textAnchor="middle" fontSize="10" fill="currentColor">Q</text><text x="139" y="28" textAnchor="middle" fontSize="9" fill="currentColor">P∧Q</text><text x="42" y="51" textAnchor="middle" fontSize="10" fill="currentColor">Đ</text><text x="91" y="51" textAnchor="middle" fontSize="10" fill="currentColor">S</text><text x="139" y="51" textAnchor="middle" fontSize="10" fill="#f97316">S</text><text x="42" y="70" textAnchor="middle" fontSize="10" fill="currentColor">Đ</text><text x="91" y="70" textAnchor="middle" fontSize="10" fill="currentColor">Đ</text><text x="139" y="70" textAnchor="middle" fontSize="10" fill="#10b981">Đ</text></svg>;
    if (simKey === 'set-venn') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-violet-600" aria-hidden="true"><circle cx="72" cy="45" r="31" fill="#6366f1" fillOpacity=".18" stroke="#6366f1" strokeWidth="2"/><circle cx="108" cy="45" r="31" fill="#10b981" fillOpacity=".18" stroke="#10b981" strokeWidth="2"/><text x="60" y="49" textAnchor="middle" fontSize="12" fill="currentColor">A</text><text x="120" y="49" textAnchor="middle" fontSize="12" fill="currentColor">B</text><text x="90" y="49" textAnchor="middle" fontSize="8" fill="currentColor">A∩B</text></svg>;
    if (simKey === 'inequality-plane') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-violet-600" aria-hidden="true"><path d="M25 72 145 18v54z" fill="currentColor" fillOpacity=".16"/><path d="M25 72 145 18" stroke="currentColor" strokeWidth="2.5"/><path d="M25 78V12M18 72h145" stroke="currentColor" strokeOpacity=".35"/><circle cx="104" cy="48" r="4" fill="#10b981"/></svg>;
    if (simKey === 'triangle-trig') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-sky-600" aria-hidden="true"><path d="M28 72 152 72 104 18z" fill="currentColor" fillOpacity=".11" stroke="currentColor" strokeWidth="2.5"/><path d="M28 72h22V50" fill="none" stroke="#10b981" strokeWidth="2"/><text x="102" y="82" textAnchor="middle" fontSize="9" fill="currentColor">a² + b² − 2ab cos C</text></svg>;
    if (simKey === 'coordinate-geometry') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-violet-600" aria-hidden="true"><path d="M18 45h144M90 10v70" stroke="currentColor" strokeOpacity=".3"/><circle cx="94" cy="42" r="27" fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeWidth="2.5"/><circle cx="94" cy="42" r="3.5" fill="#f59e0b"/></svg>;
    if (simKey === 'circular-motion') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-indigo-600" aria-hidden="true"><circle cx="80" cy="45" r="31" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="4 3"/><circle cx="111" cy="45" r="5" fill="#f59e0b"/><path d="M110 45H80m0 0 7-5m-7 5 7 5" stroke="#10b981" strokeWidth="2.5"/></svg>;
    if (simKey === 'spring-motion') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-indigo-600" aria-hidden="true"><path d="M18 19v52m-7-52h14m-14 52h14M25 45h25l9-17 13 34 13-34 13 34 13-34 13 34 12-17h18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/><rect x="135" y="34" width="26" height="22" rx="4" fill="#f59e0b" fillOpacity=".2" stroke="#f59e0b"/></svg>;
    if (simKey === 'fluid-pressure') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-sky-600" aria-hidden="true"><path d="M38 12v65h76V12" fill="#0ea5e9" fillOpacity=".1" stroke="currentColor" strokeWidth="2.5"/><path d="M41 37h70v38H41z" fill="#0ea5e9" fillOpacity=".18" stroke="none"/><path d="M125 37v37m0 0-6-8m6 8 6-8" stroke="#f97316" strokeWidth="2.5"/></svg>;
    if (simKey === 'combinatorics') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-violet-600" aria-hidden="true"><circle cx="45" cy="24" r="8" fill="#6366f1"/><circle cx="45" cy="66" r="8" fill="#6366f1"/><circle cx="90" cy="24" r="8" fill="#10b981"/><circle cx="90" cy="66" r="8" fill="#10b981"/><path d="M54 24h27M54 66h27M99 24l24 20m-24 22 24-20" stroke="currentColor" strokeWidth="2"/><text x="143" y="50" textAnchor="middle" fontSize="11" fill="currentColor">C(n,k)</text></svg>;
    if (simKey === 'reaction-pathway') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-emerald-600" aria-hidden="true"><rect x="9" y="25" width="45" height="40" rx="8" fill="currentColor" fillOpacity=".13" stroke="currentColor"/><rect x="68" y="25" width="45" height="40" rx="8" fill="#f59e0b" fillOpacity=".15" stroke="#d97706"/><rect x="127" y="25" width="45" height="40" rx="8" fill="#6366f1" fillOpacity=".13" stroke="#6366f1"/><path d="M54 45h13m46 0h13" stroke="currentColor" strokeWidth="2"/><text x="31" y="49" textAnchor="middle" fontSize="8" fill="currentColor">Chất đầu</text><text x="90" y="49" textAnchor="middle" fontSize="8" fill="currentColor">Điều kiện</text><text x="149" y="49" textAnchor="middle" fontSize="8" fill="currentColor">Sản phẩm</text></svg>;
    if (simKey === 'metal-lattice') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-indigo-600" aria-hidden="true"><path d="M25 25h130M25 48h130M25 71h130M45 16v64m45-64v64m45-64v64" stroke="currentColor" strokeOpacity=".2"/><circle cx="45" cy="25" r="7" fill="#6366f1"/><circle cx="90" cy="48" r="7" fill="#6366f1"/><circle cx="135" cy="71" r="7" fill="#6366f1"/><circle cx="68" cy="36" r="3.5" fill="#10b981"/><circle cx="113" cy="59" r="3.5" fill="#10b981"/></svg>;
    if (simKey === 'complex-ion') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-indigo-600" aria-hidden="true"><circle cx="90" cy="45" r="17" fill="currentColor" fillOpacity=".16" stroke="currentColor" strokeWidth="2"/><text x="90" y="49" textAnchor="middle" fontSize="11" fill="currentColor">M</text>{[0,1,2,3].map(i=>{const a=Math.PI/2*i;const x=90+Math.cos(a)*55,y=45+Math.sin(a)*30;return <g key={i}><path d={`M90 45L${x} ${y}`} stroke="#10b981"/><circle cx={x} cy={y} r="9" fill="#10b981" fillOpacity=".14" stroke="#10b981"/><text x={x} y={y+3} textAnchor="middle" fontSize="8" fill="currentColor">L</text></g>})}</svg>;
    if (simKey === 'nuclear-model' || simKey === 'nuclear-decay') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-rose-600" aria-hidden="true"><circle cx="48" cy="46" r="19" fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeDasharray="3 3"/><circle cx="42" cy="40" r="6" fill="#ef4444"/><circle cx="53" cy="40" r="6" fill="#f59e0b"/><circle cx="42" cy="52" r="6" fill="#f59e0b"/><path d="M81 28c18 0 18 36 36 36s18-36 36-36" fill="none" stroke="currentColor" strokeWidth="2.5"/><text x="48" y="80" textAnchor="middle" fontSize="8" fill="currentColor">hạt nhân</text></svg>;
    if (simKey.includes('atom') || simKey.includes('periodic')) return <svg viewBox="0 0 180 90" className="h-20 w-40 text-indigo-600" aria-hidden="true"><circle cx="90" cy="45" r="8" fill="currentColor"/><ellipse {...base} cx="90" cy="45" rx="54" ry="20"/><ellipse {...base} cx="90" cy="45" rx="54" ry="20" transform="rotate(60 90 45)"/><circle cx="143" cy="44" r="4" fill="#10b981"/><circle cx="62" cy="19" r="4" fill="#f59e0b"/></svg>;
    if (simKey.includes('bond') || simKey.includes('organic') || simKey.includes('redox') || simKey.includes('equilibrium')) return <svg viewBox="0 0 180 90" className="h-16 w-32 text-emerald-600" aria-hidden="true"><path {...base} d="M26 45h35m25 0h35"/><circle cx="24" cy="45" r="15" fill="currentColor" fillOpacity=".16" stroke="currentColor" strokeWidth="2"/><circle cx="72" cy="45" r="15" fill="#f59e0b" fillOpacity=".2" stroke="#d97706" strokeWidth="2"/><circle cx="136" cy="45" r="15" fill="#8b5cf6" fillOpacity=".18" stroke="#7c3aed" strokeWidth="2"/><text x="24" y="49" textAnchor="middle" fontSize="11" fill="currentColor">A</text><text x="72" y="49" textAnchor="middle" fontSize="11" fill="currentColor">e⁻</text><text x="136" y="49" textAnchor="middle" fontSize="11" fill="currentColor">B</text></svg>;
    if (simKey.includes('circuit') || simKey.includes('electric') || simKey.includes('magnetic')) return <svg viewBox="0 0 180 90" className="h-20 w-40 text-amber-600" aria-hidden="true"><path {...base} d="M20 45h25m90 0h25V20H20v25m0 0v25h140V45"/><path d="M73 36l-9 9 9 9m34-18 9 9-9 9" fill="none" stroke="currentColor" strokeWidth="3"/><rect x="77" y="32" width="27" height="26" rx="5" fill="#f59e0b" fillOpacity=".18" stroke="currentColor" strokeWidth="2"/></svg>;
    if (simKey.includes('wave') || simKey.includes('pendulum') || simKey === 'trig-circle') return <svg viewBox="0 0 180 90" className="h-16 w-32 text-sky-600" aria-hidden="true"><path {...base} d="M10 46h160" strokeOpacity=".25"/><path d="M10 45c15-38 30-38 45 0s30 38 45 0 30-38 45 0 18 20 25 0" fill="none" stroke="currentColor" strokeWidth="3"/><circle cx="55" cy="45" r="4" fill="#f59e0b"/><circle cx="100" cy="45" r="4" fill="#10b981"/></svg>;
    if (simKey.includes('vector') || simKey.includes('geometry') || simKey.includes('inequality') || simKey.includes('function') || simKey.includes('calculus') || simKey.includes('sequence') || simKey.includes('stats') || simKey.includes('probability')) return <svg viewBox="0 0 180 90" className="h-20 w-40 text-violet-600" aria-hidden="true"><path {...base} d="M18 72V14m0 58h145" strokeOpacity=".45"/><path d="M24 65l35-23 28 11 53-38" fill="none" stroke="currentColor" strokeWidth="3"/><circle cx="59" cy="42" r="4" fill="#f59e0b"/><circle cx="87" cy="53" r="4" fill="#10b981"/></svg>;
    if (simKey.includes('nuclear')) return <svg viewBox="0 0 180 90" className="h-20 w-40 text-rose-600" aria-hidden="true"><circle cx="42" cy="45" r="8" fill="#f59e0b"/><circle cx="63" cy="38" r="7" fill="#ef4444"/><circle cx="59" cy="56" r="7" fill="#f59e0b"/><path {...base} d="M80 45h22m0 0 9-8m-9 8 9 8m8-8h32"/><circle cx="149" cy="45" r="10" fill="currentColor" fillOpacity=".2" stroke="currentColor" strokeWidth="2"/></svg>;
    if (simKey.includes('thermal') || simKey.includes('thermo') || simKey.includes('energy') || simKey.includes('motion') || simKey.includes('newton') || simKey.includes('momentum')) return <svg viewBox="0 0 180 90" className="h-20 w-40 text-orange-600" aria-hidden="true"><path {...base} d="M16 70h148M30 68 90 20l60 48"/><rect x="77" y="42" width="25" height="20" rx="4" fill="#f59e0b" fillOpacity=".25" stroke="currentColor" strokeWidth="2"/><path d="M90 39V22m0 0-6 7m6-7 6 7" stroke="currentColor" strokeWidth="2"/></svg>;
    return <svg viewBox="0 0 180 90" className="h-20 w-40 text-indigo-600" aria-hidden="true"><path {...base} d="M18 68h145M30 66V18m0 48 38-32 30 16 38-28"/><circle cx="98" cy="48" r="5" fill="#10b981"/></svg>;
  };

  return (
    <div className="rounded-xl border border-outline bg-surface-container p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
        <div className="shrink-0 rounded-lg bg-surface p-2 border border-outline/60"><Illustration /></div>
        <div className="min-w-0 flex-1 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-primary">
            Ví dụ thực tế · {ragLesson?.lessonTitle || 'Bài học'}
          </span>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container">{simulation?.enabled === false || simKey === 'none' ? 'Minh họa theo bài' : 'Có mô hình tương tác'}</span>
        </div>
        <MathContent className="text-sm sm:text-base leading-relaxed">
          {ragLesson.realWorldExample}
        </MathContent>
        <div className="mt-1 pt-2 border-t border-outline/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="min-w-0 flex-1 text-xs font-semibold text-on-surface-muted">{modelName}</span>
          {simulation?.enabled !== false && simKey !== 'none' && <button type="button" onClick={goToSimulation} className="inline-flex shrink-0 whitespace-nowrap rounded-lg bg-primary-container px-3 py-2 text-xs font-bold text-on-primary-container hover:brightness-95">Mở mô hình ↓</button>}
        </div>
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
