import React, { useMemo, useState } from 'react';
import { SUBJECT_META } from '../data/appData.js';
import { MathContent } from './MathContent.jsx';
import { Simulation } from './Simulation.jsx';
import { citationForSource } from '../lib/rag.js';

const Icon = ({ children, className = '' }) => <span className={`material-symbols-outlined ${className}`.trim()} aria-hidden="true">{children}</span>;

function ChapterIllustration({ type }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return <svg viewBox="0 0 180 95" className="w-full max-w-[180px] h-24 text-primary" aria-hidden="true">
    {type==='trig' && <><circle cx="52" cy="47" r="34" {...common}/><path d="M12 47h80M52 5v84M52 47l25-22" {...common}/><path d="M105 65 C120 5 145 5 166 65" {...common}/></>}
    {type==='wave' && <><path d="M8 48 C22 5 38 5 52 48 S82 91 96 48 126 5 140 48 160 91 174 48" {...common}/><path d="M8 48h166" stroke="currentColor" strokeWidth="1" opacity=".3"/></>}
    {type==='molecule' && <><path d="M40 48L86 20L128 55L86 78Z" {...common}/><circle cx="40" cy="48" r="12" fill="#0D9488"/><circle cx="86" cy="20" r="12" fill="#7C3AED"/><circle cx="128" cy="55" r="12" fill="#D97706"/><circle cx="86" cy="78" r="9" fill="#0D9488"/></>}
    {type==='book' && <><path d="M22 18Q47 9 89 25V81Q50 65 22 75Z" {...common}/><path d="M158 18Q133 9 91 25V81Q130 65 158 75Z" {...common}/><path d="M90 25v56" {...common}/><path d="M37 36q19-5 38 3M37 49q19-5 38 3M103 39q19-7 39-3M103 52q19-7 39-3" {...common}/></>}
    {type==='venn' && <><circle cx="70" cy="46" r="30" {...common}/><circle cx="108" cy="46" r="30" {...common}/><path d="M89 18v56" stroke="currentColor" strokeDasharray="3 4"/></>}
  </svg>;
}

export function HomeView({ grade, subject, chapters, activeHook, hookRevealed, masteryMap, onChooseGrade, onChooseSubject, onChangeHook, onRevealHook, onOpenChapter, onResume }) {
  const chosen = Boolean(grade && subject);
  const [selectedGuess, setSelectedGuess] = useState(null);
  const hook = activeHook;
  const meta = SUBJECT_META[subject || hook.subject];
  const subjectOptions = Object.entries(SUBJECT_META);
  const gradeLabel = grade || hook.grade || '11';
  const getMastery = (chapterIndex) => {
    const lessonList = chapters?.[chapterIndex]?.lessons || [];
    if (!lessonList.length || !subject || !grade) return 0;
    return Math.round(lessonList.reduce((sum, _, lessonIndex) => sum + (masteryMap[`${subject}-${grade}-${chapterIndex}-${lessonIndex}`] || 0), 0) / lessonList.length);
  };
  return <section className="flex flex-col gap-6">
    {!chosen ? <>
      <div className="rounded-2xl bg-surface border border-outline overflow-hidden grid grid-cols-1 lg:grid-cols-[1.3fr_.7fr]">
        <div className="p-6 sm:p-8 flex flex-col gap-5">
          <div><span className="rounded-full bg-subject-container text-on-subject-container px-3 py-1 font-label text-label-sm">{hook.tag}</span><p className="font-label text-label-sm text-primary mt-4">BÍ MẬT KHOA HỌC HÔM NAY</p></div>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">{hook.question}</h1>
          <p className="font-body text-body-md text-on-surface-muted">{hook.teaser}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">{hook.guesses.map((guess,index)=><button key={guess.label} type="button" onClick={()=>{setSelectedGuess(index);onRevealHook();}} className={`rounded-lg border p-3.5 text-left font-body text-body-sm transition-colors ${selectedGuess===index?'border-primary bg-primary-container text-on-primary-container':'border-outline bg-surface-container hover:border-primary text-on-surface'}`}>{guess.label}</button>)}</div>
          {hookRevealed && <div className="rounded-md bg-success-container text-on-success-container p-3.5 font-body text-body-sm"><strong>{selectedGuess!==null&&hook.guesses[selectedGuess]?.isBest?'Chính xác!':'Cùng khám phá nhé!'}</strong> {hook.reveal}</div>}
          <div className="flex flex-wrap gap-2"><button type="button" onClick={()=>{onChooseSubject(hook.subject);onChooseGrade(hook.grade||'11');}} className="self-start inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:bg-primary-hover">Khám phá bài học này <Icon>arrow_forward</Icon></button><button type="button" onClick={()=>{setSelectedGuess(null);onChangeHook();}} className="inline-flex items-center gap-1.5 rounded-full bg-surface-container border border-outline px-4 py-2 font-label text-label-sm text-on-surface"> <Icon>refresh</Icon> Đổi câu dẫn dắt</button></div>
        </div>
        <div className="bg-surface-sidebar p-6 flex flex-col items-center justify-center gap-4"><ChapterIllustration type={hook.svgType}/><p className="font-label text-label-sm text-on-surface-muted text-center">{hook.caption}</p><div className="rounded-xl bg-surface border border-outline p-4 w-full max-w-xs"><p className="font-label text-label-sm text-on-surface-muted mb-2">BẮT ĐẦU HÀNH TRÌNH</p><p className="font-title text-title-md text-on-surface">Chọn khối lớp và môn học</p><p className="font-body text-body-sm text-on-surface-muted mt-1">Bạn có thể thay đổi lựa chọn bất cứ lúc nào.</p></div></div>
      </div>
      <div className="rounded-xl bg-surface border border-outline p-5 sm:p-6 flex flex-col gap-4"><div><h2 className="font-title text-title-md text-on-surface">Thiết lập không gian học tập</h2><p className="font-body text-body-sm text-on-surface-muted">Chọn khối lớp và môn học để xem mục lục theo chương trình Kết nối tri thức.</p></div>
        <div><p className="font-label text-label-sm text-on-surface-muted mb-2">Khối lớp</p><div className="flex flex-wrap gap-2">{['10','11','12'].map(item=><button key={item} onClick={()=>onChooseGrade(item)} className={`rounded-full px-4 py-2 font-label text-label-sm ${grade===item?'bg-primary text-on-primary':'bg-surface-container border border-outline text-on-surface'}`}>Lớp {item}</button>)}</div></div>
        <div><p className="font-label text-label-sm text-on-surface-muted mb-2">Môn học</p><div className="flex flex-wrap gap-2">{subjectOptions.map(([key,item])=><button key={key} onClick={()=>onChooseSubject(key)} className={`rounded-full px-4 py-2 font-label text-label-sm ${subject===key?'bg-subject text-on-subject':'bg-surface-container border border-outline text-on-surface'}`}>{item.name}</button>)}</div></div>
      </div>
    </> : <>
      <div className="course-intro">
        <div className="course-heading">
          <div className="course-kicker"><span className="course-kicker-dot"/> KHÔNG GIAN HỌC TẬP <span className="course-kicker-separator">/</span> KẾT NỐI TRI THỨC</div>
          <div className="course-title-row"><div><h1 className="course-title">{meta.name} <span>Lớp {gradeLabel}</span></h1><p className="course-subtitle">Chọn một chương để mở bài học và khám phá mô phỏng tương tác.</p></div><button type="button" onClick={onResume} className="course-cta"><span className="course-cta-icon"><Icon>play_arrow</Icon></span><span>Vào học ngay</span><Icon className="course-cta-arrow">arrow_forward</Icon></button></div>
        </div>
        <div className="course-stats" aria-label="Tổng quan khóa học">
          <div className="course-stat"><span className="course-stat-icon indigo"><Icon>grid_view</Icon></span><div><strong>{chapters.length}</strong><span>chương học</span></div></div>
          <div className="course-stat"><span className="course-stat-icon mint"><Icon>auto_stories</Icon></span><div><strong>{chapters.reduce((sum, chapter) => sum + chapter.lessonsCount, 0)}</strong><span>bài học</span></div></div>
          <div className="course-stat course-stat-note"><span className="course-stat-icon amber"><Icon>tips_and_updates</Icon></span><div><strong>Học theo nhịp của bạn</strong><span>Bài học ngắn · mô phỏng trực quan</span></div></div>
        </div>
      </div>
      <div className="chapter-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">{chapters.map((chapter,index)=>{
        const mastery=getMastery(index);const label=mastery>=75?'Làm chủ':mastery>0?`${mastery}% tiến độ`:'Chưa học';
        const summary = chapter.lessons?.map((lesson) => lesson.replace(/^Bài \d+:\s*/, '')).join(' · ') || chapter.sim;
        return <button key={chapter.id} type="button" onClick={()=>onOpenChapter(index)} aria-label={`Mở ${chapter.title}`} className={`chapter-card chapter-card-${index % 3} text-left h-full rounded-xl bg-surface border border-outline overflow-hidden flex flex-col cursor-pointer transition-all hover:-translate-y-1 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
          <div className="chapter-art bg-surface-sidebar border-b border-outline p-4 flex items-center justify-center"><span className="chapter-art-index">CHƯƠNG {String(index + 1).padStart(2, '0')}</span><ChapterIllustration type={chapter.svgType}/><span className="chapter-art-caption">{meta.short.toUpperCase()} · LỚP {gradeLabel}</span></div>
          <div className="chapter-content p-5 flex-1 flex flex-col justify-between gap-4"><div className="flex flex-col gap-2.5"><div className="chapter-meta-row"><span className="chapter-tag">{meta.short} {gradeLabel} <span>·</span> KNTT</span><span className={`chapter-status ${mastery > 0 ? 'is-progress' : ''}`}><span className="chapter-status-dot"/>{label}</span></div><h2 className="font-title text-title-md text-on-surface">{chapter.title}</h2><p className="chapter-summary">{summary}</p></div><div className="chapter-footer"><div className="chapter-progress-track" role="progressbar" aria-label={`Tiến độ ${chapter.title}`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={mastery}><span style={{width:`${mastery}%`}}/></div><div className="chapter-footer-row"><span className="chapter-lesson-info"><Icon>auto_stories</Icon>{chapter.lessonsCount} bài học <i/> <span className="chapter-sim">{chapter.sim}</span></span><span className="chapter-link">Mở chương <Icon>arrow_forward</Icon></span></div></div></div>
        </button>;
      })}</div>
    </>}
  </section>;
}

export function LessonView({ grade, subject, chapters, activeChapterIndex, activeLessonIndex, currentLesson, lessonContent, currentMastery, masteryMap, simPreset, ragStatus, ragSources = [], onBackHome, onChooseLesson, onOpenExercises, onOpenAi, onBumpMastery }) {
  const [outlineOpen, setOutlineOpen] = useState(false);
  const chapter = chapters[activeChapterIndex] || chapters[0];
  const meta = SUBJECT_META[subject];
  return <section className="flex flex-col gap-6">
    <div className="rounded-lg bg-surface border border-outline px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-1.5 font-body text-body-sm text-on-surface-muted"><button onClick={onBackHome} className="hover:text-primary hover:underline font-medium">Trang chủ</button><span>›</span><span>Lớp {grade}</span><span>›</span><button onClick={onBackHome} className="hover:text-primary hover:underline font-medium">{meta.name}</button><span>›</span><span>{chapter.title.split(':')[0]}</span></div>
      <div className="flex flex-wrap gap-2"><button type="button" onClick={onOpenAi} className="inline-flex items-center gap-1.5 rounded-full bg-primary-container text-on-primary-container px-3.5 py-2 font-label text-label-sm"><Icon>auto_awesome</Icon> Hỏi AI bài này</button><button type="button" onClick={()=>setOutlineOpen((open)=>!open)} className="inline-flex items-center gap-1.5 rounded-full bg-surface-container border border-outline px-3.5 py-2 font-label text-label-sm text-on-surface md:hidden"><Icon>menu_book</Icon> Mục lục bài</button></div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)] gap-5 items-start">
      <aside className={`${outlineOpen?'block':'hidden'} lg:block rounded-xl bg-surface-sidebar border border-outline p-4 flex flex-col gap-4`}><div className="flex items-center justify-between"><h2 className="font-title text-title-md text-on-surface">Mục lục Chương & Bài</h2><button className="lg:hidden" onClick={()=>setOutlineOpen(false)} aria-label="Đóng mục lục"><Icon>close</Icon></button></div>
        {chapters.map((item,cIndex)=><div key={item.id} className="flex flex-col gap-1.5"><h3 className="font-label text-label-sm text-on-surface px-2">{item.title}</h3>{item.lessons.map((lesson,lIndex)=><button key={`${cIndex}-${lIndex}`} onClick={()=>{onChooseLesson(cIndex,lIndex);setOutlineOpen(false);}} className={`text-left rounded-md px-3 py-2 font-body text-body-sm transition-colors ${cIndex===activeChapterIndex&&lIndex===activeLessonIndex?'bg-primary-container text-on-primary-container font-semibold border-l-4 border-primary':'text-on-surface-muted hover:bg-surface hover:text-on-surface'}`}>{lesson}</button>)}</div>)}
      </aside>
      <article className="rounded-xl bg-surface border border-outline p-5 sm:p-8 flex flex-col gap-6 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-subject-container text-on-subject-container px-3 py-1 font-label text-label-sm">{meta.short} {grade} · KNTT</span><span className={`rounded-full px-3 py-1 font-label text-label-sm ${currentMastery>=75?'bg-success-container text-on-success-container':currentMastery>0?'bg-primary-container text-on-primary-container':'bg-surface-container text-on-surface-muted'}`}>{currentMastery>=75?`Làm chủ (${currentMastery}%)`:currentMastery>0?`Đang luyện (${currentMastery}%)`:'Mới khám phá'}</span></div>
        <div className="flex flex-wrap items-start justify-between gap-3"><h1 className="font-headline text-headline-lg text-on-surface text-balance max-w-3xl">{currentLesson}</h1><button type="button" onClick={onOpenExercises} className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm"><Icon>edit_note</Icon> Luyện tập 3 bước</button></div>
        {ragStatus !== 'loading' && <section className={`rag-source-panel ${ragSources.length ? 'has-sources' : 'no-sources'} rounded-lg border p-4 sm:p-5`} aria-label="Nguồn học liệu đã kiểm chứng">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2"><Icon className="text-xl">{ragSources.length ? 'library_books' : 'menu_book'}</Icon><h2 className="font-title text-title-md">Nguồn học liệu</h2></div>
            {ragSources.length > 0 && <span className="rag-source-verified font-label text-label-sm"><Icon className="text-base">verified</Icon> Đã xác minh · {Math.min(ragSources.length, 2)} đoạn xem trước</span>}
          </div>
          {ragSources.length > 0 ? <div className="flex flex-col gap-3">{ragSources.slice(0, 2).map((source) => <article className="rag-source-excerpt rounded-md border p-3 sm:p-4" key={source.chunkId}>
            <p className="font-label text-label-sm text-on-surface-muted mb-2">{citationForSource(source)}{source.sectionTitle ? ` · ${source.sectionTitle}` : ''}</p>
            <MathContent className="rag-source-text font-body text-body-sm text-on-surface leading-relaxed">{source.text.trim()}</MathContent>
          </article>)}</div> : <p className="font-body text-body-sm text-on-surface-muted">{ragStatus === 'unavailable' ? 'Kho nguồn SGK chưa sẵn sàng. Bài học và mô phỏng vẫn dùng bình thường.' : 'Chưa có trích đoạn SGK đã kiểm chứng cho bài này. Gia sư sẽ không tự tạo số trang hoặc trích dẫn.'}</p>}
        </section>}
        <div className="rounded-lg border border-outline overflow-hidden"><div className="grid grid-cols-3 bg-surface-container">{['1. Gợi mở tư duy','2. Bản chất cốt lõi','3. Mô phỏng trực quan'].map((step,index)=><div key={step} className={`p-2.5 sm:p-3 text-center font-label text-[10px] sm:text-label-sm ${index===0?'text-primary':''}`}>{step}</div>)}</div></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-lg bg-surface-sidebar border border-outline p-5 flex flex-col gap-2"><div className="flex items-center gap-2 text-primary"><Icon>psychology</Icon><h2 className="font-title text-title-md">1. Gợi mở tư duy</h2></div><MathContent className="font-body text-body-md text-on-surface text-pretty leading-relaxed">{lessonContent.socratic}</MathContent></section>
          <section className="rounded-lg bg-subject-container/50 border border-outline p-5 flex flex-col gap-2"><div className="flex items-center gap-2 text-on-subject-container"><Icon>lightbulb</Icon><h2 className="font-title text-title-md">2. Bản chất cốt lõi</h2></div><MathContent className="font-body text-body-md text-on-surface text-pretty leading-relaxed">{lessonContent.core}</MathContent></section>
        </div>
        <div className="flex flex-col gap-2"><h2 className="font-title text-title-md text-on-surface">3. {lessonContent.simTitle}</h2><p className="font-body text-body-sm text-on-surface-muted">{lessonContent.simSubtitle}</p><Simulation key={subject} subject={subject} externalPreset={simPreset} onBumpMastery={onBumpMastery}/></div>
        <div className="rounded-lg bg-surface-container p-4 flex flex-wrap items-center justify-between gap-3"><div><p className="font-label text-label-sm text-on-surface">Hoàn thành phần học</p><p className="font-body text-body-sm text-on-surface-muted">Luyện tập để củng cố kiến thức và tăng mức độ làm chủ.</p></div><button onClick={()=>onBumpMastery(5)} className="rounded-full bg-success text-on-success px-4 py-2 font-label text-label-sm">Đánh dấu đã học</button></div>
      </article>
    </div>
  </section>;
}

export function FlashcardView({ cards, onUpdateCards, onBack, onAskAi }) {
  const [filter, setFilter] = useState('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const list = useMemo(() => {
    if (filter !== 'due') return cards;
    const due = cards.filter((card)=>card.status!=='remembered');
    return due.length ? due : cards;
  }, [cards, filter]);
  const safeIndex = list.length ? index % list.length : 0;
  const card = list[safeIndex];
  const remembered = cards.filter((item)=>item.status==='remembered').length;
  const review = cards.length-remembered;
  const next = (delta) => { if (!list.length) return; setIndex((current)=>(current+delta+list.length)%list.length); setFlipped(false); };
  const mark = (status) => {
    if (!card) return;
    onUpdateCards(cards.map((item)=>item.id===card.id?{...item,status}:item));
    next(1);
  };
  return <section className="flex flex-col gap-6 max-w-3xl mx-auto w-full">
    <div className="flex flex-wrap items-center justify-between gap-3"><button onClick={()=>onBack()} className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-primary font-label text-label-sm"><Icon>arrow_back</Icon> Quay lại bài học</button><div className="flex flex-wrap gap-2"><span className="rounded-full bg-surface-container px-3 py-1 font-label text-label-sm">{list.length?`${safeIndex+1} / ${list.length}`:'0 / 0'}</span><span className="rounded-full bg-success-container text-on-success-container px-3 py-1 font-label text-label-sm">Đã nhớ: {remembered}</span><span className="rounded-full bg-warning-container text-on-warning-container px-3 py-1 font-label text-label-sm">Cần ôn: {review}</span></div></div>
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"><div><h1 className="font-headline text-headline-lg text-on-surface">Flashcard Ôn Tập Khái Niệm</h1><p className="font-body text-body-sm text-on-surface-muted mt-1">Nhấp thẻ hoặc nhấn Enter để lật; dùng các nút bên dưới để chuyển thẻ.</p></div><div className="rounded-full bg-surface-container p-1 inline-flex"><button onClick={()=>{setFilter('all');setIndex(0);setFlipped(false);}} className={`rounded-full px-3 py-1 font-label text-label-sm ${filter==='all'?'bg-primary text-on-primary':'text-on-surface-muted'}`}>Tất cả</button><button onClick={()=>{setFilter('due');setIndex(0);setFlipped(false);}} className={`rounded-full px-3 py-1 font-label text-label-sm ${filter==='due'?'bg-primary text-on-primary':'text-on-surface-muted'}`}>Cần ôn</button></div></div>
    {card ? <div className="perspective-1000 w-full"><button type="button" onClick={()=>setFlipped((value)=>!value)} onKeyDown={(event)=>{if(event.key==='ArrowRight'){event.preventDefault();next(1);}if(event.key==='ArrowLeft'){event.preventDefault();next(-1);}}} aria-pressed={flipped} className={`relative w-full min-h-[310px] sm:min-h-[360px] rounded-2xl border border-outline shadow-sm preserve-3d ${flipped?'rotate-y-180':''}`}>
      <div className="absolute inset-0 backface-hidden rounded-2xl bg-surface p-6 sm:p-9 flex flex-col items-center justify-center gap-5"><div className="w-full flex items-center justify-between gap-2"><span className="rounded-full bg-primary-container text-on-primary-container px-3 py-1 font-label text-label-sm">{card.tag}</span><span className="rounded-full bg-surface-container text-on-surface-muted px-2.5 py-1 font-label text-label-sm">{card.status==='remembered'?'Đã nhớ':card.status==='review'?'Cần ôn lại':'Thẻ mới'}</span></div><p className="font-label text-label-sm text-primary">MẶT TRƯỚC</p><MathContent as="h2" className="font-headline text-headline-md text-on-surface text-balance text-center">{card.front}</MathContent><p className="font-body text-body-sm text-on-surface-muted">Nhấp để xem lời giải</p></div>
      <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-primary-container p-6 sm:p-9 flex flex-col items-center justify-center gap-5"><p className="font-label text-label-sm text-on-primary-container">GIẢI THÍCH TRỰC QUAN & CÔNG THỨC</p><MathContent className="font-body text-body-lg text-on-primary-container text-pretty text-center">{card.back}</MathContent><p className="font-body text-body-sm text-on-primary-container/70">Nhấp để quay lại mặt trước</p></div>
    </button></div> : <div className="rounded-xl bg-surface border border-outline p-10 text-center"><Icon className="text-4xl text-success">task_alt</Icon><h2 className="font-title text-title-md mt-2">Chưa có flashcard</h2><p className="font-body text-body-sm text-on-surface-muted">Hãy thêm thẻ từ Gia sư AI hoặc khôi phục dữ liệu mẫu.</p></div>}
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2"><button onClick={()=>next(-1)} className="rounded-full bg-surface border border-outline px-4 py-2 font-label text-label-sm">‹ Thẻ trước</button><div className="flex flex-wrap gap-2"><button disabled={!card} onClick={()=>mark('review')} className="rounded-full bg-warning-container text-on-warning-container px-4 py-2 font-label text-label-sm disabled:opacity-40">Cần ôn lại</button><button disabled={!card} onClick={()=>mark('remembered')} className="rounded-full bg-success text-on-success px-4 py-2 font-label text-label-sm disabled:opacity-40">Đã nhớ</button></div><button onClick={()=>next(1)} className="rounded-full bg-surface border border-outline px-4 py-2 font-label text-label-sm">Thẻ tiếp ›</button></div>
    <button type="button" onClick={()=>onAskAi(`Giải thích thêm flashcard: ${card?.front||'khái niệm đang học'}`,'step')} className="self-center font-label text-label-sm text-primary hover:underline">Hỏi Gia sư AI về thẻ này</button>
  </section>;
}

export function ErrorLogView({ errors, onReset, onResolve, onRetry, onAskAi, onBack }) {
  const active = errors.filter((item)=>!item.resolved).length;
  return <section className="flex flex-col gap-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><button onClick={()=>onBack()} className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-primary font-label text-label-sm"><Icon>arrow_back</Icon> Quay lại bài học</button><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 font-label text-label-sm ${active?'bg-error-container text-on-error-container':'bg-success-container text-on-success-container'}`}>{active?`${active} lỗi cần khắc phục`:'Đã khắc phục toàn bộ lỗi!'}</span><button onClick={onReset} className="rounded-full bg-surface border border-outline px-3 py-1.5 font-label text-label-sm">Khôi phục mẫu</button></div></div>
    <div><h1 className="font-headline text-headline-lg text-on-surface">Sổ Lỗi Sai Cá Nhân</h1><p className="font-body text-body-sm text-on-surface-muted mt-1">Tự động ghi nhận các câu làm sai từ phần luyện tập. Hãy xem lại lỗ hổng và thử dạng bài tương tự.</p></div>
    {errors.length===0 ? <div className="rounded-xl bg-surface border border-outline p-8 text-center flex flex-col items-center gap-3"><Icon className="text-4xl text-success">verified</Icon><h2 className="font-title text-title-md text-on-surface">Chưa có lỗi sai nào được ghi nhận</h2><p className="font-body text-body-sm text-on-surface-muted max-w-md">Hãy thử sức với phần Luyện tập 3 bước; bất kỳ câu làm sai nào sẽ được lưu tại đây để bạn ôn lại.</p></div> : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">{errors.map((item)=><article key={item.id} className={`error-log-card ${item.resolved?'is-resolved':'is-active'} rounded-xl border p-5 flex flex-col justify-between gap-4`}>
      <div className="flex flex-col gap-3"><header className="flex items-start justify-between gap-2"><div className="min-w-0"><MathContent as="h2" className="font-title text-title-md text-on-surface break-words">{item.title}</MathContent><p className="font-body text-body-sm text-on-surface-muted mt-1">{item.lessonTag}</p></div><span className={`rounded-full px-2.5 py-0.5 font-label text-label-sm shrink-0 ${item.resolved?'bg-success-container text-on-success-container':'bg-error-container text-on-error-container'}`}>{item.resolved?'Đã sửa':item.category}</span></header><MathContent className="error-step-content rounded-md p-3 font-body text-body-md break-words"><strong>Bước sai:</strong> {item.wrongStep}</MathContent><MathContent className="error-gap-content font-body text-body-sm"><strong>Lỗ hổng:</strong> {item.gap}</MathContent></div>
      <footer className="error-log-card-footer pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-2"><button onClick={()=>onAskAi(item)} className="rounded-full bg-surface-container border border-outline px-3 py-1.5 font-label text-label-sm">Hỏi AI</button><button onClick={()=>onResolve(item.id)} className="rounded-full bg-surface-container border border-outline px-3 py-1.5 font-label text-label-sm">{item.resolved?'Mở lại':'Đã hiểu'}</button></div><button onClick={()=>onRetry(item)} className="rounded-full bg-primary text-on-primary px-3.5 py-1.5 font-label text-label-sm">Làm lại tương tự</button></footer>
    </article>)}</div>}
  </section>;
}
