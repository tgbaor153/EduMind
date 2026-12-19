import React, { useEffect, useRef, useState } from 'react';
import { SUBJECT_META } from '../data/appData.js';

const icon = (name, className = '') => <span className={`material-symbols-outlined ${className}`.trim()} aria-hidden="true">{name}</span>;
const navItems = [
  { id: 'home', icon: 'home', label: 'Trang chủ khám phá' },
  { id: 'lesson', icon: 'menu_book', label: 'Bài học & Mô phỏng' },
  { id: 'library', icon: 'library_books', label: 'Kho học liệu' },
  { id: 'flashcard', icon: 'style', label: 'Flashcard ôn tập' },
  { id: 'error-log', icon: 'warning', label: 'Sổ lỗi sai cá nhân' },
];

export function Header({ grade, subject, streak, dueCount, errorCount, darkMode, defaultTheme = 'light', defaultGrade = '10', defaultSubject = 'toan', pomoSeconds, pomoPhase, pomoRunning, accountUser, accountStatus, syncStatus, accountError, accountBusy = false, onGoogleSignIn, onSignOut, onRetryAccountSync, onChooseGrade, onChooseSubject, onSetDefaultTheme, onSetDefaultGrade, onSetDefaultSubject, onToggleTheme, onTogglePomodoro, onOpenAi, onHome }) {
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const selectorRef = useRef(null);
  const accountRef = useRef(null);
  const selectableSubjects = Object.entries(SUBJECT_META).filter(([key]) => key !== 'van');
  const selectedSubject = selectableSubjects.find(([key]) => key === subject)?.[1] || SUBJECT_META.toan;
  const timeLabel = `${String(Math.floor(pomoSeconds / 60)).padStart(2, '0')}:${String(pomoSeconds % 60).padStart(2, '0')}`;

  useEffect(() => {
    if (!selectorOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!selectorRef.current?.contains(event.target)) setSelectorOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectorOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [selectorOpen]);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const closeOnOutsidePointer = (event) => {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [accountOpen]);

  return (
    <header className="ed-header sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-outline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[72px] flex items-center justify-between gap-3">
        <div className="relative flex items-center gap-2 shrink-0" ref={selectorRef}>
          <button type="button" onClick={onHome} className="flex items-center gap-2.5 text-left shrink-0" aria-label="EduMind trang chủ">
            <span className="ed-brand-mark w-10 h-10 rounded-xl flex items-center justify-center shadow-sm">
              <svg className="ed-brand-glyph" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path className="ed-brand-page" d="M6.5 15.5c5.6-2.2 10.8-1.7 17.5 2.5v18.1c-5.9-3.3-11.7-3.6-17.5-1.5V15.5Z" />
                <path className="ed-brand-page" d="M24 18c6.7-4.2 11.9-4.7 17.5-2.5v19.1c-5.8-2.1-11.6-1.8-17.5 1.5V18Z" />
                <path className="ed-brand-detail" d="M24 18v18M11 22.5c3.8-.7 6.6.1 9 1.4M11 27.2c3.8-.5 6.6.2 9 1.5m7-4.7c3.3-1.9 6.2-2.3 10-1.7m-10 6.4c3.3-1.8 6.2-2.2 10-1.7" />
                <path className="ed-brand-spark" d="M34.5 2.5c.8 3.3 2 4.5 5.3 5.3-3.3.8-4.5 2-5.3 5.3-.8-3.3-2-4.5-5.3-5.3 3.3-.8 4.5-2 5.3-5.3Z" />
                <path className="ed-brand-spark-small" d="M12 7c.4 1.6 1 2.2 2.6 2.6-1.6.4-2.2 1-2.6 2.6-.4-1.6-1-2.2-2.6-2.6 1.6-.4 2.2-1 2.6-2.6Z" />
              </svg>
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-title-md font-bold text-on-surface leading-tight">EduMind</span>
              <span className="brand-subtitle">GIA SƯ AI <i/> HỌC TẬP SỐ</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSelectorOpen((open) => !open)}
            className="ed-selector-trigger inline-flex min-h-10 items-center gap-1.5 rounded-full border border-outline bg-surface-container px-2.5 sm:px-3 font-label text-label-sm text-on-surface hover:border-primary hover:bg-primary-container transition-colors"
            aria-label={`Chọn lớp và môn học. Hiện tại: lớp ${grade}, ${selectedSubject.name}`}
            aria-expanded={selectorOpen}
            aria-controls="ed-selector-menu"
          >
            {icon('tune', 'text-primary')}
            <span className="hidden sm:inline">Lớp {grade} · {selectedSubject.short}</span>
            {icon(selectorOpen ? 'expand_less' : 'expand_more', 'text-base')}
          </button>

          {selectorOpen && <div id="ed-selector-menu" role="dialog" aria-label="Chọn khối lớp và môn học" className="ed-selector-popover absolute left-0 top-full z-[60] mt-3 w-[min(390px,calc(100vw-24px))] rounded-2xl border border-outline bg-surface p-4 shadow-2xl sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div><h2 className="font-title text-title-md text-on-surface">Không gian học tập</h2><p className="mt-1 font-body text-body-sm text-on-surface-muted">Chọn lớp và môn để xem nội dung phù hợp.</p></div>
              <button type="button" onClick={() => setSelectorOpen(false)} className="rounded-full p-1.5 text-on-surface-muted hover:bg-surface-container" aria-label="Đóng menu">{icon('close')}</button>
            </div>
            <section className="mb-4">
              <h3 className="mb-2 font-label text-label-sm text-on-surface-muted">Khối lớp</h3>
              <div className="grid grid-cols-3 gap-2">
                {['10', '11', '12'].map((item) => <button key={item} type="button" aria-pressed={grade === item} onClick={() => onChooseGrade(item)} className={`ed-selector-option min-h-10 rounded-xl border px-2 font-label text-label-sm transition-colors ${grade === item ? 'border-primary bg-primary text-on-primary shadow-sm' : 'border-outline bg-surface-container text-on-surface hover:border-primary'}`}><span>Lớp {item}</span>{grade === item && icon('check_circle', 'text-lg')}</button>)}
              </div>
            </section>
            <section>
              <h3 className="mb-2 font-label text-label-sm text-on-surface-muted">Môn học</h3>
              <div className="grid grid-cols-2 gap-2">
                {selectableSubjects.map(([key, meta]) => <button key={key} type="button" aria-pressed={subject === key} onClick={() => onChooseSubject(key)} className={`ed-selector-option is-subject min-h-10 rounded-xl border px-3 font-label text-label-sm transition-colors ${subject === key ? 'border-subject bg-subject text-on-subject shadow-sm' : 'border-outline bg-surface-container text-on-surface hover:border-subject'}`}><span>{meta.name}</span>{subject === key && icon('check_circle', 'text-lg')}</button>)}
              </div>
            </section>
            <button type="button" onClick={() => setSelectorOpen(false)} className="mt-4 w-full rounded-xl bg-primary-container px-4 py-2.5 font-label text-label-sm text-on-primary-container">Xong</button>
          </div>}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <span className="streak-pill hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-label-sm" title="Tăng streak khi hoàn thành phiên học, trả lời đúng câu luyện tập hoặc đánh dấu đã học">{icon('local_fire_department')} <span>{streak} ngày</span></span>
          <button type="button" onClick={onTogglePomodoro} aria-label={pomoRunning ? 'Tạm dừng Pomodoro' : pomoPhase === 'study' ? 'Bắt đầu phiên học Pomodoro' : 'Bắt đầu giờ giải lao Pomodoro'} className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-surface border border-outline px-3 py-2 font-mono text-mono-md text-on-surface hover:border-primary" title={pomoRunning ? 'Tạm dừng bộ đếm' : pomoPhase === 'study' ? 'Bắt đầu phiên học' : 'Bắt đầu giải lao'}>
            {icon(pomoRunning ? 'pause' : 'timer', 'text-primary')} <span className="tabular-nums">{timeLabel}</span>
          </button>
          <button type="button" onClick={onToggleTheme} className="theme-toggle" aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'} aria-pressed={darkMode}><span>{icon(darkMode ? 'light_mode' : 'dark_mode')}</span><span className="theme-toggle-label">{darkMode ? 'Tối' : 'Sáng'}</span></button>
          <div className="ed-account-control relative" ref={accountRef}>
            <button type="button" onClick={() => setAccountOpen((open) => !open)} className="ed-account-button" aria-label={accountUser ? `Tài khoản ${accountUser.email || ''}` : 'Tài khoản'} aria-expanded={accountOpen}>
              {icon(accountUser ? 'account_circle' : 'person')}<span className="hidden lg:inline">{accountUser ? (accountUser.user_metadata?.full_name || accountUser.email || 'Tài khoản') : 'Tài khoản'}</span>{accountUser && icon('cloud_done', 'ed-account-cloud')}
            </button>
            {accountOpen && <section className="ed-account-popover absolute right-0 top-full z-[70] mt-3 w-[min(340px,calc(100vw-24px))] rounded-2xl border border-outline bg-surface p-4 shadow-2xl" aria-label="Trạng thái tài khoản">
              {accountUser ? <>
                <p className="font-label text-label-sm text-on-surface-muted">Đang đăng nhập</p>
                <p className="mt-1 break-all font-body text-body-sm font-semibold text-on-surface">{accountUser.email || 'Tài khoản Google'}</p>
                <p className="mt-2 flex items-center gap-1.5 font-body text-body-sm text-on-surface-muted" role="status">{icon(syncStatus === 'synced' ? 'cloud_done' : syncStatus === 'saving' ? 'cloud_upload' : syncStatus === 'error' || syncStatus === 'offline' ? 'cloud_off' : 'cloud_sync')}{syncStatus === 'synced' ? 'Đã đồng bộ dữ liệu học tập' : syncStatus === 'saving' ? 'Đang lưu dữ liệu lên tài khoản…' : syncStatus === 'offline' ? 'Ngoại tuyến · dữ liệu được giữ trên thiết bị' : syncStatus === 'error' ? 'Chưa đồng bộ được dữ liệu' : 'Đang tải dữ liệu tài khoản…'}</p>
                {accountError && <p className="mt-2 font-body text-body-sm text-error" role="alert">{accountError}</p>}
                <div className="mt-4 border-t border-outline pt-4">
                  <h3 className="font-label text-label-sm font-semibold text-on-surface">Cài đặt mặc định khi vào web</h3>
                  <label htmlFor="account-default-theme" className="mt-3 block font-label text-label-sm text-on-surface-muted">Giao diện</label>
                  <select id="account-default-theme" className="ed-account-setting-select" value={defaultTheme} disabled={['loading', 'checking', 'choose'].includes(syncStatus)} onChange={(event) => onSetDefaultTheme?.(event.target.value)}>
                    <option value="light">Sáng</option>
                    <option value="dark">Tối</option>
                  </select>
                  <label htmlFor="account-default-grade" className="mt-3 block font-label text-label-sm text-on-surface-muted">Lớp mặc định</label>
                  <select id="account-default-grade" className="ed-account-setting-select" value={defaultGrade} disabled={['loading', 'checking', 'choose'].includes(syncStatus)} onChange={(event) => onSetDefaultGrade?.(event.target.value)}>
                    <option value="10">Lớp 10</option>
                    <option value="11">Lớp 11</option>
                    <option value="12">Lớp 12</option>
                  </select>
                  <label htmlFor="account-default-subject" className="mt-3 block font-label text-label-sm text-on-surface-muted">Môn mặc định</label>
                  <select id="account-default-subject" className="ed-account-setting-select" value={defaultSubject} disabled={['loading', 'checking', 'choose'].includes(syncStatus)} onChange={(event) => onSetDefaultSubject?.(event.target.value)}>
                    <option value="toan">Toán học</option>
                    <option value="ly">Vật lí</option>
                    <option value="hoa">Hóa học</option>
                  </select>
                </div>
                {(syncStatus === 'offline' || syncStatus === 'error') && <button type="button" onClick={onRetryAccountSync} className="mt-3 min-h-11 w-full rounded-xl border border-outline bg-surface-container px-3 py-2 font-label text-label-sm font-semibold text-on-surface hover:border-primary">Thử đồng bộ lại</button>}
                <button type="button" onClick={onSignOut} className="mt-4 w-full rounded-xl border border-outline bg-surface-container px-3 py-2 font-label text-label-sm text-on-surface hover:border-primary">Đăng xuất</button>
              </> : accountStatus === 'unconfigured' ? <>
                <h2 className="font-title text-title-md text-on-surface">Đăng nhập bằng Google</h2>
                <p className="mt-2 font-body text-body-sm leading-relaxed text-on-surface-muted">Dùng tài khoản Google cá nhân để đồng bộ flashcard, sổ lỗi sai và tiến độ giữa các thiết bị. EduMind chỉ dùng email để nhận diện tài khoản, không xin quyền đọc Gmail.</p>
                <p className="mt-2 rounded-lg border border-outline bg-surface-container px-3 py-2 font-body text-[13px] leading-relaxed text-on-surface-muted" role="status">Đăng nhập đang chờ cấu hình Supabase và Google OAuth; dữ liệu hiện vẫn lưu trên thiết bị này.</p>
                {accountError && <p className="mt-2 font-body text-body-sm text-error" role="alert">{accountError}</p>}
                <button type="button" onClick={onGoogleSignIn} disabled={accountBusy} className="ed-btn-primary mt-3 min-h-12 w-full rounded-xl">{accountBusy ? 'Đang kết nối…' : 'Tiếp tục với Google'}</button>              </> : accountStatus === 'loading' ? <p className="font-body text-body-sm text-on-surface-muted">Đang kiểm tra phiên đăng nhập…</p> : <>
                <h2 className="font-title text-title-md text-on-surface">Lưu dữ liệu theo tài khoản</h2>
                <p className="mt-2 font-body text-body-sm leading-relaxed text-on-surface-muted">Đăng nhập Google để đồng bộ flashcard, sổ lỗi sai và tiến độ học cá nhân giữa các thiết bị.</p>
                {accountError && <p className="mt-2 font-body text-body-sm text-error" role="alert">{accountError}</p>}
                <button type="button" onClick={onGoogleSignIn} disabled={accountBusy} className="ed-btn-primary mt-3 min-h-12 w-full rounded-xl">{accountBusy ? 'Đang kết nối…' : 'Tiếp tục với Google'}</button>              </>}
            </section>}
          </div>
          <button type="button" onClick={onOpenAi} className="ai-header-button hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:bg-primary-hover">{icon('auto_awesome')} Gia sư AI</button>
        </div>
      </div>
    </header>
  );
}

export function Sidebar({ view, grade, subject, dueCount, errorCount, pomoSeconds, pomoPhase, pomoRunning, pomoMinutes = 25, pomoBreakMinutes = 5, pomoPreset = '', onNavigate, onOpenExercises, onTogglePomodoro, onSetPomodoroPreset, onOpenReminder }) {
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
          {[{study:10,rest:5,label:'10/5'},{study:25,rest:5,label:'25/5'},{study:45,rest:10,label:'45/10'}].map((preset)=>{const selected=pomoPreset===preset.label;return <button key={preset.label} type="button" aria-pressed={selected} onClick={()=>onSetPomodoroPreset?.(preset.study,preset.rest)} className={`ed-pomodoro-preset rounded-md border px-2 py-1.5 font-label text-[10px] ${selected?'border-primary bg-primary-container text-on-primary-container':'border-outline bg-surface-container text-on-surface-muted hover:border-primary'}`}>{preset.label}</button>;})}
        </div>
        <button type="button" onClick={onTogglePomodoro} className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-container border border-outline px-3 py-2 font-label text-label-sm hover:border-primary">{icon(pomoRunning?'pause':'play_arrow')} {pomoRunning?'Tạm dừng':pomoPhase==='study'?'Bắt đầu phiên học':'Bắt đầu giải lao'}</button>
      </div>
    </aside>
  );
}

export function MobileNav({ view, dueCount, errorCount, onNavigate, onOpenAi }) {
  const items = [
    { id:'home', label:'Khám phá', icon:'home' },
    { id:'lesson', label:'Bài học', icon:'menu_book' },
    { id:'library', label:'Học liệu', icon:'library_books' },
    { id:'flashcard', label:'Flashcard', icon:'style', badge:dueCount },
    { id:'error-log', label:'Lỗi sai', icon:'warning', badge:errorCount },
  ];
  return <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-outline grid grid-cols-6 h-16" aria-label="Điều hướng di động">
    {items.map((item)=><button key={item.id} type="button" aria-current={view===item.id?'page':undefined} onClick={()=>onNavigate(item.id)} className={`ed-mobile-nav-item relative flex flex-col items-center justify-center gap-0.5 font-label text-[10px] ${view===item.id?'text-primary font-semibold':'text-on-surface-muted'}`}>
      {icon(item.icon,'text-xl')}<span>{item.label}</span>{item.badge>0&&<span className="absolute top-1.5 right-3 rounded-full bg-error text-on-error px-1.5 text-[9px]">{item.badge}</span>}
    </button>)}
    <button type="button" onClick={onOpenAi} className="flex flex-col items-center justify-center gap-0.5 text-primary font-label text-[10px]">{icon('auto_awesome','text-xl')}<span>Gia sư AI</span></button>
  </nav>;
}

export function Footer({ onNavigate }) {
  return <footer className="ed-footer bg-surface border-t border-outline mt-auto py-5"><div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-on-surface-muted font-body text-body-sm"><span>© EduMind · Học tập Số & Gia sư AI Gắn Mô phỏng</span><div className="flex flex-wrap items-center gap-4"><button onClick={()=>onNavigate('home')} className="hover:underline">Trang chủ</button><button onClick={()=>onNavigate('library')} className="hover:underline">Kho học liệu</button><button onClick={()=>onNavigate('flashcard')} className="hover:underline">Flashcard ôn tập</button><button onClick={()=>onNavigate('error-log')} className="hover:underline">Sổ lỗi sai cá nhân</button></div></div></footer>;
}

export function ProgressMigrationDialog({ email, type = 'new', onImport, onStartFresh, onCancel }) {
  if (!email) return null;
  const hasConflict = type === 'conflict';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 ed-progress-overlay"
      role="presentation"
    >
      <section
        className="w-full max-w-lg rounded-2xl border p-5 shadow-2xl sm:p-6 ed-progress-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="progress-migration-title"
      >
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container">
          {icon('cloud_sync', 'text-2xl')}
        </span>

        <h2
          id="progress-migration-title"
          className="mt-3 font-headline text-headline-md text-on-surface"
        >
          {hasConflict ? 'Chọn bản tiến độ muốn giữ' : 'Chọn dữ liệu cho tài khoản mới'}
        </h2>

        <p className="mt-2 break-all font-label text-label-sm text-primary">{email}</p>

        <p className="mt-3 font-body text-body-sm leading-relaxed text-on-surface-muted">
          {hasConflict
            ? 'Có tiến độ mới trên thiết bị và trên tài khoản. Chọn bản muốn tiếp tục sử dụng. Bản còn lại không bị xóa khỏi thiết bị hoặc đám mây.'
            : 'Tài khoản này chưa có dữ liệu học tập trên đám mây. Em có thể đồng bộ dữ liệu đang lưu trên thiết bị hoặc bắt đầu hồ sơ mới. Bản lưu trên thiết bị không bị xóa.'}
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onImport}
            className="min-h-12 flex-1 rounded-xl px-4 py-3 font-label text-label-sm font-semibold ed-progress-primary"
          >
            {hasConflict ? 'Dùng bản trên thiết bị' : 'Đồng bộ dữ liệu trên máy'}
          </button>
          <button
            type="button"
            onClick={onStartFresh}
            className="min-h-12 flex-1 rounded-xl border px-4 py-3 font-label text-label-sm ed-progress-secondary"
          >
            {hasConflict ? 'Dùng bản trên tài khoản' : 'Bắt đầu hồ sơ mới'}
          </button>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-3 w-full rounded-xl px-3 py-2 font-label text-label-sm text-on-surface-muted hover:bg-surface-container"
        >
          Đăng xuất và quay lại
        </button>
      </section>
    </div>
  );
}

export function ReminderPopup({ open, onClose, dueCount, errorCount, streak, pomodoroNotice = '', pomoPhase = 'study', onStartPomodoro, onFlashcards, onErrors }) {
  if (!open) return null;
  return <div className="ed-reminder-popup" role="dialog" aria-label="Nhắc nhở ôn tập">
    <div className="ed-reminder-header"><h3 className="ed-reminder-title">{icon('notifications_active','ed-reminder-icon')} {pomodoroNotice?'Hết giờ Pomodoro':'Nhắc nhở ôn tập định kỳ'}</h3><button onClick={onClose} className="ed-reminder-close" aria-label="Đóng">{icon('close')}</button></div>
    {pomodoroNotice&&<div className="ed-reminder-notice">{pomodoroNotice}<button type="button" onClick={onStartPomodoro} className="ed-reminder-primary">{pomoPhase==='break'?'Bắt đầu giải lao':'Bắt đầu phiên học'}</button></div>}
    <p className="ed-reminder-copy">Bạn đang có <strong>{dueCount} thẻ Flashcard</strong> cần ôn tập và <strong>{errorCount} lỗi sai</strong> cần luyện lại để giữ vững chuỗi {streak} ngày.</p>
    <div className="ed-reminder-actions"><button onClick={onFlashcards} className="ed-reminder-primary">Ôn Flashcard ngay</button><button onClick={onErrors} className="ed-reminder-secondary">Xem Sổ lỗi sai</button></div>
  </div>;
}
