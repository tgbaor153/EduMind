import React, { useState } from 'react';
import { SUBJECT_META } from '../data/appData.js';

const icon = (name, className = '') => <span className={`material-symbols-outlined ${className}`.trim()} aria-hidden="true">{name}</span>;
const navItems = [
  { id: 'home', icon: 'home', label: 'Trang chủ khám phá' },
  { id: 'lesson', icon: 'menu_book', label: 'Bài học & Mô phỏng' },
  { id: 'flashcard', icon: 'style', label: 'Flashcard ôn tập' },
  { id: 'error-log', icon: 'warning', label: 'Sổ lỗi sai cá nhân' },
];

export function Header({ grade, subject, streak, dueCount, errorCount, darkMode, pomoSeconds, pomoPhase, pomoRunning, onChooseGrade, onChooseSubject, onToggleTheme, onTogglePomodoro, onOpenAi, onHome }) {
  const [selectorOpen, setSelectorOpen] = useState(false);
  const timeLabel = `${String(Math.floor(pomoSeconds / 60)).padStart(2, '0')}:${String(pomoSeconds % 60).padStart(2, '0')}`;
  return (
    <header className="ed-header sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-outline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[72px] flex items-center justify-between gap-3">
        <button type="button" onClick={onHome} className="flex items-center gap-2.5 text-left shrink-0" aria-label="EduMind trang chủ">
          <span className="ed-brand-mark w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm">{icon('school', 'text-2xl')}</span>
          <span className="flex flex-col">
            <span className="font-headline text-title-md font-bold text-on-surface leading-tight">EduMind</span>
            <span className="brand-subtitle">THPT Trần Quý Cáp <i/> AI Learning</span>
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-5">
          <div className="flex flex-col gap-1">
            <span className="font-label text-[10px] text-on-surface-muted uppercase tracking-wide">Khối lớp</span>
            <div className="inline-flex items-center gap-1 rounded-full bg-surface-container p-1 border border-outline">
              {['10', '11', '12'].map((item) => <button key={item} type="button" aria-pressed={grade === item} onClick={() => onChooseGrade(item)} className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${grade === item ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-muted hover:text-on-surface'}`}>Lớp {item}</button>)}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-[10px] text-on-surface-muted uppercase tracking-wide">Môn học</span>
            <div className="inline-flex items-center gap-1 rounded-full bg-surface-container p-1 border border-outline">
              {Object.entries(SUBJECT_META).map(([key, meta]) => <button key={key} type="button" aria-pressed={subject === key} onClick={() => onChooseSubject(key)} className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${subject === key ? 'bg-subject text-on-subject shadow-sm' : 'text-on-surface-muted hover:text-on-surface'}`}>{meta.short}</button>)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="streak-pill hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-label-sm">{icon('local_fire_department')} <span>{streak} ngày</span></span>
          <button type="button" onClick={onTogglePomodoro} className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-surface border border-outline px-3 py-2 font-mono text-mono-md text-on-surface hover:border-primary" title={pomoRunning ? 'Tạm dừng bộ đếm' : 'Bắt đầu bộ đếm'}>
            {icon(pomoRunning ? 'pause' : 'timer', 'text-primary')} <span className="tabular-nums">{timeLabel}</span>
          </button>
          <button type="button" onClick={onToggleTheme} className="theme-toggle" aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'} aria-pressed={darkMode}><span>{icon(darkMode ? 'light_mode' : 'dark_mode')}</span><span className="theme-toggle-label">{darkMode ? 'Tối' : 'Sáng'}</span></button>
          <button type="button" onClick={onOpenAi} className="ai-header-button hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:bg-primary-hover">{icon('auto_awesome')} Gia sư AI</button>
          <button type="button" onClick={() => setSelectorOpen((open) => !open)} className="lg:hidden inline-flex items-center gap-1 rounded-full bg-surface-container border border-outline px-3 py-2 font-label text-label-sm">{icon('tune')} <span>{grade && subject ? `${grade} · ${SUBJECT_META[subject].short}` : 'Chọn lớp · môn'}</span></button>
        </div>
      </div>
      {selectorOpen && <div className="lg:hidden border-t border-outline bg-surface px-4 py-3 flex flex-col gap-3">
        <div><p className="font-label text-label-sm text-on-surface-muted mb-2">Khối lớp</p><div className="flex gap-2">{['10','11','12'].map((item)=><button key={item} onClick={()=>{onChooseGrade(item);setSelectorOpen(false);}} className={`rounded-full px-4 py-1.5 text-label-sm ${grade===item?'bg-primary text-on-primary':'bg-surface-container text-on-surface'}`}>Lớp {item}</button>)}</div></div>
        <div><p className="font-label text-label-sm text-on-surface-muted mb-2">Môn học</p><div className="flex flex-wrap gap-2">{Object.entries(SUBJECT_META).map(([key,meta])=><button key={key} onClick={()=>{onChooseSubject(key);setSelectorOpen(false);}} className={`rounded-full px-4 py-1.5 text-label-sm ${subject===key?'bg-subject text-on-subject':'bg-surface-container text-on-surface'}`}>{meta.name}</button>)}</div></div>
        <button onClick={()=>setSelectorOpen(false)} className="self-end text-primary font-label text-label-sm">Đóng</button>
      </div>}
    </header>
  );
}

export function Sidebar({ view, grade, subject, dueCount, errorCount, pomoSeconds, pomoPhase, pomoRunning, pomoMinutes = 25, pomoBreakMinutes = 5, onNavigate, onOpenExercises, onTogglePomodoro, onSetPomodoroPreset, onOpenReminder }) {
  const timeLabel = `${String(Math.floor(pomoSeconds / 60)).padStart(2, '0')}:${String(pomoSeconds % 60).padStart(2, '0')}`;
  return (
    <aside className="ed-sidebar hidden md:flex w-64 xl:w-72 shrink-0 rounded-xl bg-surface-sidebar border border-outline p-4 flex-col justify-between gap-5 md:sticky md:top-24">
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2"><span className="font-label text-label-sm text-on-surface-muted uppercase tracking-wide">Không gian học tập</span><button type="button" onClick={onOpenReminder} className="rounded-full p-2 hover:bg-surface text-on-surface-muted" aria-label="Nhắc nhở">{icon('notifications_active')}</button></div>
        <nav className="ed-sidebar-nav flex flex-col gap-1.5" aria-label="Điều hướng chính">
          {navItems.map((item) => <button key={item.id} type="button" onClick={() => onNavigate(item.id)} aria-current={view===item.id?'page':undefined} className={`ed-nav-item flex items-center justify-between rounded-md px-3 py-2.5 font-label text-label-sm text-left transition-colors ${view===item.id?'bg-primary-container text-on-primary-container':'hover:bg-surface text-on-surface'}`}>
            <span className="flex items-center gap-2.5">{icon(item.icon)} {item.label}</span>
            {item.id==='flashcard' && <span className="rounded-full bg-error-container text-on-error-container px-2 py-0.5 text-[10px]">{dueCount}</span>}
            {item.id==='error-log' && <span className="rounded-full bg-error-container text-on-error-container px-2 py-0.5 text-[10px]">{errorCount}</span>}
            {item.id==='lesson' && <span className="rounded-full bg-surface border border-outline px-2 py-0.5 text-[10px]">{grade&&subject?`${SUBJECT_META[subject].short} ${grade}`:'Mới'}</span>}
          </button>)}
        </nav>
        <button type="button" onClick={onOpenExercises} className="flex items-center justify-between rounded-md px-3 py-2.5 font-label text-label-sm text-on-surface hover:bg-surface"><span className="flex items-center gap-2.5">{icon('edit_note')} Luyện tập 3 bước</span><span className="text-primary">30s</span></button>
      </div>
      <div className="ed-pomodoro rounded-xl bg-surface border border-outline p-3 flex flex-col gap-3">
        <div className="flex items-center justify-between"><span className="font-label text-label-sm text-on-surface-muted">Pomodoro</span><span className="text-[10px] text-on-surface-muted">{pomoPhase==='study'?`Phiên học · ${pomoMinutes}/${pomoBreakMinutes}`:`Giải lao · ${pomoBreakMinutes} phút`}</span></div>
        <div className="font-mono text-2xl font-semibold text-primary text-center tabular-nums">{timeLabel}</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[{study:10,rest:5,label:'10/5'},{study:25,rest:5,label:'25/5'},{study:45,rest:10,label:'45/10'}].map((preset)=><button key={preset.label} type="button" onClick={()=>onSetPomodoroPreset?.(preset.study,preset.rest)} className={`rounded-md border px-2 py-1.5 font-label text-[10px] ${pomoMinutes===preset.study&&pomoBreakMinutes===preset.rest?'border-primary bg-primary-container text-on-primary-container':'border-outline bg-surface-container text-on-surface-muted hover:border-primary'}`}>{preset.label}</button>)}
        </div>
        <button type="button" onClick={onTogglePomodoro} className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-container border border-outline px-3 py-2 font-label text-label-sm hover:border-primary">{icon(pomoRunning?'pause':'play_arrow')} {pomoRunning?'Tạm dừng':'Bắt đầu phiên học'}</button>
      </div>
    </aside>
  );
}

export function MobileNav({ view, dueCount, errorCount, onNavigate, onOpenAi }) {
  const items = [
    { id:'home', label:'Khám phá', icon:'home' },
    { id:'lesson', label:'Bài học', icon:'menu_book' },
    { id:'flashcard', label:'Flashcard', icon:'style', badge:dueCount },
    { id:'error-log', label:'Lỗi sai', icon:'warning', badge:errorCount },
  ];
  return <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-outline grid grid-cols-5 h-16" aria-label="Điều hướng di động">
    {items.map((item)=><button key={item.id} type="button" onClick={()=>onNavigate(item.id)} className={`relative flex flex-col items-center justify-center gap-0.5 font-label text-[10px] ${view===item.id?'text-primary font-semibold':'text-on-surface-muted'}`}>
      {icon(item.icon,'text-xl')}<span>{item.label}</span>{item.badge>0&&<span className="absolute top-1.5 right-3 rounded-full bg-error text-on-error px-1.5 text-[9px]">{item.badge}</span>}
    </button>)}
    <button type="button" onClick={onOpenAi} className="flex flex-col items-center justify-center gap-0.5 text-primary font-label text-[10px]">{icon('auto_awesome','text-xl')}<span>Gia sư AI</span></button>
  </nav>;
}

export function Footer({ onNavigate }) {
  return <footer className="ed-footer bg-surface border-t border-outline mt-auto py-5"><div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-on-surface-muted font-body text-body-sm"><span>© EduMind · Học tập Số & Gia sư AI Gắn Mô phỏng</span><div className="flex flex-wrap items-center gap-4"><button onClick={()=>onNavigate('home')} className="hover:underline">Trang chủ</button><button onClick={()=>onNavigate('flashcard')} className="hover:underline">Flashcard ôn tập</button><button onClick={()=>onNavigate('error-log')} className="hover:underline">Sổ lỗi sai cá nhân</button></div></div></footer>;
}

export function ReminderPopup({ open, onClose, dueCount, errorCount, streak, onFlashcards, onErrors }) {
  if (!open) return null;
  return <div className="fixed bottom-20 md:bottom-5 left-4 z-50 w-[340px] max-w-[calc(100vw-2rem)] rounded-xl bg-surface border border-outline-strong shadow-2xl p-4 flex flex-col gap-3" role="dialog" aria-label="Nhắc nhở ôn tập">
    <div className="flex items-center justify-between"><h3 className="font-title text-title-md text-on-surface">{icon('notifications_active','text-primary mr-1')} Nhắc nhở ôn tập định kỳ</h3><button onClick={onClose} className="rounded-full p-1 hover:bg-surface-container" aria-label="Đóng">{icon('close')}</button></div>
    <p className="font-body text-body-sm text-on-surface-muted">Bạn đang có <strong>{dueCount} thẻ Flashcard</strong> cần ôn tập và <strong>{errorCount} lỗi sai</strong> cần luyện lại để giữ vững chuỗi {streak} ngày.</p>
    <div className="flex flex-wrap gap-2"><button onClick={onFlashcards} className="rounded-full bg-primary text-on-primary px-3.5 py-1.5 font-label text-label-sm">Ôn Flashcard ngay</button><button onClick={onErrors} className="rounded-full bg-subject-container text-on-subject-container px-3.5 py-1.5 font-label text-label-sm">Xem Sổ lỗi sai</button></div>
  </div>;
}
