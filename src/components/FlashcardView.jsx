import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SUBJECT_META } from '../data/appData.js';
import { MathContent } from './MathContent.jsx';

const Icon = ({ children, className = '' }) => <span className={'material-symbols-outlined ' + className} aria-hidden="true">{children}</span>;
const MAX_FILES = 5;
const MAX_FILE_BYTES = Math.floor(2.5 * 1024 * 1024);
const SUPPORTED_FILE_TYPES = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'epub', 'mobi', 'txt', 'md', 'csv', 'json', 'js', 'jsx', 'ts', 'tsx', 'py', 'html', 'css', 'xml'];

function isDue(card, now) {
  if (card.status !== 'remembered' || !card.dueAt) return true;
  const dueAt = Date.parse(card.dueAt);
  return !Number.isFinite(dueAt) || dueAt <= now;
}

function deckIdFor(card) {
  if (card.deckId) return card.deckId;
  const looksAiGenerated = card.createdBy === 'ai' || String(card.tag || '').toLowerCase().includes('ai');
  if (looksAiGenerated && card.tag) return 'legacy-ai-' + card.tag + '-' + (card.subject || '') + '-' + (card.grade || '');
  return 'legacy-' + card.id;
}

function formatDate(value) {
  if (!Number.isFinite(Date.parse(value))) return 'Vừa tạo';
  return new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

function formatFileSize(bytes = 0) {
  return bytes < 1024 * 1024 ? Math.max(1, Math.round(bytes / 1024)) + ' KB' : (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

const SOURCE_LABELS = {
  lesson: 'Bài học EduMind',
  material: 'Kho học liệu EduMind',
  file: 'Tệp tải lên',
  text: 'Nội dung nhập',
  manual: 'Tự tạo',
};

function groupIntoDecks(cards, now) {
  const grouped = new Map();
  cards.forEach((card) => {
    const id = deckIdFor(card);
    if (!grouped.has(id)) {
      const createdBy = card.createdBy || (String(card.tag || '').toLowerCase().includes('ai') ? 'ai' : 'manual');
      grouped.set(id, {
        id,
        title: card.deckName || (createdBy === 'ai'
          ? 'Flashcard AI · ' + String(card.tag || 'bộ cũ').replace(/\s*·\s*AI tạo$/i, '')
          : card.sourceName || card.tag || 'Bộ thẻ cá nhân'),
        sourceType: card.sourceType || (createdBy === 'ai' ? 'lesson' : 'manual'),
        sourceName: card.sourceName || (createdBy === 'ai' ? 'Nguồn chưa được lưu ở bộ thẻ cũ' : card.tag || 'Thẻ đã lưu từ trước'),
        sourceCitation: card.sourceCitation || '',
        createdBy,
        createdAt: card.createdAt || '',
        subject: card.subject || '',
        grade: card.grade || '',
        cards: [],
      });
    }
    grouped.get(id).cards.push(card);
  });
  return [...grouped.values()].map((deck) => ({
    ...deck,
    dueCount: deck.cards.filter((card) => isDue(card, now)).length,
    rememberedCount: deck.cards.filter((card) => card.status === 'remembered').length,
  })).sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)));
}

export function FlashcardView({
  cards = [],
  learningMaterials = [],
  currentMaterial = null,
  onUpdateCards,
  onAddCard,
  onGenerateDeck,
  onRecordStudyActivity,
  onBack,
  onAskAi,
}) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [reviewDeckId, setReviewDeckId] = useState('');
  const [reviewDueOnly, setReviewDueOnly] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createMode, setCreateMode] = useState('material');
  const [selectedMaterialId, setSelectedMaterialId] = useState(currentMaterial?.id || '');
  const [deckTitle, setDeckTitle] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [files, setFiles] = useState([]);
  const [formNotice, setFormNotice] = useState('');
  const [generating, setGenerating] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [frontInput, setFrontInput] = useState('');
  const [backInput, setBackInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [now, setNow] = useState(Date.now());
  const fileInputRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selectedMaterialId) return;
    setSelectedMaterialId(currentMaterial?.id || learningMaterials[0]?.id || '');
  }, [selectedMaterialId, currentMaterial, learningMaterials]);

  const decks = useMemo(() => groupIntoDecks(cards, now), [cards, now]);
  const visibleDecks = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase('vi');
    return decks.filter((deck) => {
      if (filter === 'due' && deck.dueCount === 0) return false;
      if (!needle) return true;
      const cardText = deck.cards.map((card) => card.front + ' ' + card.back).join(' ');
      return (deck.title + ' ' + deck.sourceName + ' ' + deck.sourceCitation + ' ' + cardText).toLocaleLowerCase('vi').includes(needle);
    });
  }, [decks, filter, search]);
  const dueCount = cards.filter((card) => isDue(card, now)).length;
  const rememberedCount = cards.filter((card) => card.status === 'remembered').length;
  const selectedMaterial = selectedMaterialId === currentMaterial?.id
    ? currentMaterial
    : learningMaterials.find((item) => item.id === selectedMaterialId) || currentMaterial || learningMaterials[0] || null;
  const activeDeck = decks.find((deck) => deck.id === reviewDeckId) || null;
  const reviewCards = activeDeck
    ? activeDeck.cards.filter((card) => !reviewDueOnly || isDue(card, now))
    : [];
  const safeIndex = reviewCards.length ? index % reviewCards.length : 0;
  const card = reviewCards[safeIndex];

  const move = (delta) => {
    if (!reviewCards.length) return;
    setIndex((current) => (current + delta + reviewCards.length) % reviewCards.length);
    setFlipped(false);
  };

  const startReview = (deck, dueOnly = false) => {
    setReviewDeckId(deck.id);
    setReviewDueOnly(dueOnly);
    setIndex(0);
    setFlipped(false);
  };

  const mark = (status) => {
    if (!card) return;
    const reviewCount = status === 'remembered' ? (card.reviewCount || 0) + 1 : 0;
    const intervalsInDays = [1, 3, 7, 14, 30, 60];
    const dueAt = status === 'remembered'
      ? new Date(now + intervalsInDays[Math.min(reviewCount - 1, intervalsInDays.length - 1)] * 86_400_000).toISOString()
      : new Date(now).toISOString();
    onUpdateCards(cards.map((item) => item.id === card.id ? { ...item, status, reviewCount, dueAt } : item));
    if (status === 'remembered') onRecordStudyActivity?.();
    if (reviewDueOnly && status === 'remembered') {
      setIndex((current) => Math.min(current, Math.max(0, reviewCards.length - 2)));
      setFlipped(false);
    } else move(1);
  };

  const addFiles = (incoming) => {
    const next = [...files];
    const notices = [];
    incoming.forEach((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!SUPPORTED_FILE_TYPES.includes(extension)) {
        notices.push(file.name + ': định dạng chưa được chatbot hỗ trợ.');
        return;
      }
      if (next.length >= MAX_FILES) {
        notices.push('Mỗi lượt tạo tối đa 5 tệp.');
        return;
      }
      if (next.reduce((total, item) => total + item.size, file.size) > MAX_FILE_BYTES) {
        notices.push('Tổng dung lượng tệp tối đa 2,5 MB mỗi lượt.');
        return;
      }
      next.push(file);
    });
    setFiles(next);
    setFormNotice(notices.join(' '));
  };

  const closeCreateForm = () => {
    if (generating) return;
    setCreateOpen(false);
    setFiles([]);
    setFormNotice('');
  };

  const generateDeck = async (event) => {
    event.preventDefault();
    if (generating) return;
    let sourceName = '';
    let sourceText = '';
    let sourceCitation = '';
    let sourceSubject = '';
    let sourceGrade = '';
    let submittedFiles = [];
    if (createMode === 'material') {
      if (!selectedMaterial?.text?.trim()) {
        setFormNotice('Nguồn học liệu này chưa có nội dung dùng được. Hãy chọn bài khác hoặc nhập nội dung.');
        return;
      }
      sourceName = selectedMaterial.sourceName || selectedMaterial.title;
      sourceText = selectedMaterial.text;
      sourceCitation = selectedMaterial.sourceCitation || '';
      sourceSubject = selectedMaterial.subject || '';
      sourceGrade = selectedMaterial.grade || '';
    } else if (createMode === 'text') {
      if (contentInput.trim().length < 40) {
        setFormNotice('Nhập tối thiểu 40 ký tự để AI có đủ ngữ cảnh tạo thẻ.');
        return;
      }
      sourceName = sourceTitle.trim() || 'Nội dung do học sinh nhập';
      sourceText = contentInput.trim();
    } else {
      if (!files.length) {
        setFormNotice('Chọn ít nhất một tệp để tạo bộ thẻ.');
        return;
      }
      submittedFiles = files;
      sourceName = files.map((file) => file.name).join(', ');
    }

    const requestedTitle = deckTitle.trim() || sourceName;
    setGenerating(true);
    setFormNotice('');
    try {
      const result = await onGenerateDeck?.({
        deckName: requestedTitle,
        sourceType: createMode === 'material' && selectedMaterial?.id === currentMaterial?.id ? 'lesson' : createMode,
        sourceName,
        sourceCitation,
        sourceText,
        sourceSubject,
        sourceGrade,
        files: submittedFiles,
      });
      if (!result?.ok) {
        setFormNotice(result?.message || 'Chưa tạo được bộ thẻ. Kiểm tra kết nối AI rồi thử lại.');
        return;
      }
      setCreateOpen(false);
      setFiles([]);
      setDeckTitle('');
      setSourceTitle('');
      setContentInput('');
      setFilter('all');
      setSearch('');
      setFormNotice('Đã tạo bộ thẻ gồm ' + result.count + ' thẻ từ nguồn đã chọn.');
    } catch (error) {
      setFormNotice(error instanceof Error ? error.message : 'Chưa tạo được bộ thẻ. Hãy thử lại.');
    } finally {
      setGenerating(false);
    }
  };

  const addManualCard = (event) => {
    event.preventDefault();
    const front = frontInput.trim();
    const back = backInput.trim();
    if (!front || !back) return;
    onAddCard({
      front,
      back,
      tag: tagInput.trim() || 'Thẻ tự tạo',
      deckName: tagInput.trim() || front.slice(0, 60),
      sourceName: 'Thẻ do em tự tạo',
      sourceType: 'manual',
      createdBy: 'manual',
    });
    setFrontInput('');
    setBackInput('');
    setTagInput('');
    setManualOpen(false);
  };

  const deleteDeck = (deck) => {
    if (!window.confirm('Xóa bộ "' + deck.title + '" và toàn bộ ' + deck.cards.length + ' thẻ trong bộ này?')) return;
    const ids = new Set(deck.cards.map((item) => item.id));
    onUpdateCards(cards.filter((item) => !ids.has(item.id)));
    if (reviewDeckId === deck.id) setReviewDeckId('');
  };

  if (reviewDeckId && activeDeck) {
    return <section className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => { setReviewDeckId(''); setFlipped(false); }} className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-muted hover:text-primary"><Icon>arrow_back</Icon> Danh sách bộ thẻ</button>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-surface-container px-3 py-1 font-label text-label-sm">{reviewCards.length ? (safeIndex + 1) + ' / ' + reviewCards.length : '0 / 0'}</span>
          <span className="rounded-full bg-success-container px-3 py-1 font-label text-label-sm text-on-success-container">Đã nhớ: {activeDeck.rememberedCount}</span>
          <span className="rounded-full bg-warning-container px-3 py-1 font-label text-label-sm text-on-warning-container">Cần ôn: {activeDeck.dueCount}</span>
        </div>
      </div>
      <header>
        <p className="font-label text-label-sm text-primary">{SOURCE_LABELS[activeDeck.sourceType] || 'Nguồn học tập'} · {activeDeck.createdBy === 'ai' ? 'AI tạo' : 'Tự tạo'}</p>
        <h1 className="mt-1 font-headline text-headline-lg text-on-surface">{activeDeck.title}</h1>
        <p className="mt-1 font-body text-body-sm text-on-surface-muted">Nhớ đúng thì thẻ hẹn lại sau 1, 3, 7, 14, 30 rồi 60 ngày.</p>
      </header>
      {card ? <div className="perspective-1000 w-full">
        <button type="button" onClick={() => setFlipped((value) => !value)} onKeyDown={(event) => { if (event.key === 'ArrowRight') { event.preventDefault(); move(1); } if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); } }} aria-pressed={flipped} className={'relative min-h-[310px] w-full rounded-2xl border border-outline shadow-sm preserve-3d sm:min-h-[360px] ' + (flipped ? 'rotate-y-180' : '')}>
          <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center gap-5 rounded-2xl bg-surface p-6 sm:p-9"><div className="flex w-full items-center justify-between gap-2"><span className="rounded-full bg-primary-container px-3 py-1 font-label text-label-sm text-on-primary-container">{activeDeck.sourceName}</span><span className="rounded-full bg-surface-container px-2.5 py-1 font-label text-label-sm text-on-surface-muted">{card.status === 'remembered' ? 'Đã nhớ' : card.status === 'review' ? 'Cần ôn lại' : 'Thẻ mới'}</span></div><p className="font-label text-label-sm text-primary">MẶT TRƯỚC</p><MathContent as="h2" className="text-balance text-center font-headline text-headline-md text-on-surface">{card.front}</MathContent><p className="font-body text-body-sm text-on-surface-muted">Nhấp để xem lời giải</p></div>
          <div className="absolute inset-0 backface-hidden rotate-y-180 flex flex-col items-center justify-center gap-5 rounded-2xl bg-primary-container p-6 sm:p-9"><p className="font-label text-label-sm text-on-primary-container">GIẢI THÍCH & CÔNG THỨC</p><MathContent className="text-pretty text-center font-body text-body-lg text-on-primary-container">{card.back}</MathContent><p className="font-body text-body-sm text-on-primary-container/70">Nhấp để quay lại mặt trước</p></div>
        </button>
      </div> : <div className="rounded-2xl border border-outline bg-surface p-10 text-center"><Icon className="text-4xl text-success">event_available</Icon><h2 className="mt-2 font-title text-title-md text-on-surface">Không còn thẻ cần ôn trong lượt này</h2><p className="mt-1 font-body text-body-sm text-on-surface-muted">Các thẻ đã nhớ sẽ xuất hiện lại khi đến lịch ôn.</p></div>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => move(-1)} disabled={!card} className="rounded-full border border-outline bg-surface px-4 py-2 font-label text-label-sm disabled:opacity-40">‹ Thẻ trước</button>
        <div className="flex flex-wrap gap-2"><button type="button" disabled={!card} onClick={() => mark('review')} className="rounded-full bg-warning-container px-4 py-2 font-label text-label-sm text-on-warning-container disabled:opacity-40">Cần ôn lại</button><button type="button" disabled={!card} onClick={() => mark('remembered')} className="rounded-full bg-success px-4 py-2 font-label text-label-sm text-on-success disabled:opacity-40">Đã nhớ</button></div>
        <button type="button" onClick={() => move(1)} disabled={!card} className="rounded-full border border-outline bg-surface px-4 py-2 font-label text-label-sm disabled:opacity-40">Thẻ tiếp ›</button>
      </div>
      {card && <div className="flex flex-wrap items-center justify-center gap-4">
        <button type="button" onClick={() => onAskAi?.('Giải thích thêm flashcard: ' + card.front, 'step')} className="font-label text-label-sm text-primary hover:underline">Hỏi Gia sư AI về thẻ này</button>
        <button type="button" onClick={() => { if (window.confirm('Xóa thẻ này khỏi bộ ôn tập?')) { onUpdateCards(cards.filter((item) => item.id !== card.id)); setIndex(0); setFlipped(false); } }} className="font-label text-label-sm text-error hover:underline">Xóa thẻ này</button>
      </div>}
    </section>;
  }

  return <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-muted hover:text-primary"><Icon>arrow_back</Icon> Quay lại bài học</button>
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-surface-container px-3 py-1 font-label text-label-sm">Bộ thẻ: {decks.length}</span>
        <span className="rounded-full bg-surface-container px-3 py-1 font-label text-label-sm">Tổng thẻ: {cards.length}</span>
        <span className="rounded-full bg-success-container px-3 py-1 font-label text-label-sm text-on-success-container">Đã nhớ: {rememberedCount}</span>
        <span className="rounded-full bg-warning-container px-3 py-1 font-label text-label-sm text-on-warning-container">Đến hạn: {dueCount}</span>
      </div>
    </div>

    <header className="flex flex-col gap-4 rounded-2xl border border-outline bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <div><p className="font-label text-label-sm uppercase tracking-wide text-primary">Không gian ôn tập</p><h1 className="mt-1 font-headline text-headline-lg text-on-surface">Thư viện Flashcard</h1><p className="mt-1 max-w-2xl font-body text-body-sm text-on-surface-muted">Xem bộ thẻ, nguồn học liệu và cách tạo trước khi bắt đầu ôn.</p></div>
      <div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setCreateOpen((value) => !value); setManualOpen(false); setFormNotice(''); }} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 font-label text-label-sm text-on-primary"><Icon>auto_awesome</Icon>{createOpen ? 'Đóng tạo bộ' : 'Tạo bộ thẻ AI'}</button><button type="button" onClick={() => { setManualOpen((value) => !value); setCreateOpen(false); setFormNotice(''); }} className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface-container px-4 py-2.5 font-label text-label-sm text-on-surface"><Icon>add</Icon>{manualOpen ? 'Đóng' : 'Thêm thẻ thủ công'}</button></div>
    </header>

    {formNotice && !createOpen && <p role="status" className="rounded-xl border border-primary/30 bg-primary-container/50 px-4 py-3 font-body text-body-sm text-on-surface">{formNotice}</p>}

    {createOpen && <form onSubmit={generateDeck} className="flex flex-col gap-4 rounded-2xl border border-outline bg-surface p-4 sm:p-6">
      <div><h2 className="font-title text-title-md text-on-surface">Tạo bộ thẻ mới</h2><p className="mt-1 font-body text-body-sm text-on-surface-muted">Chọn nguồn, EduMind sẽ tạo 5 thẻ và lưu nguồn cùng nhãn AI vào thư viện.</p></div>
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface-container p-1">
        {[{id:'material',label:'Học liệu web',icon:'menu_book'},{id:'file',label:'Tải tệp lên',icon:'attach_file'},{id:'text',label:'Nhập nội dung',icon:'edit_note'}].map((item) => <button key={item.id} type="button" aria-pressed={createMode === item.id} onClick={() => { setCreateMode(item.id); setFormNotice(''); }} className={'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 font-label text-[11px] sm:text-label-sm ' + (createMode === item.id ? 'bg-primary text-on-primary' : 'text-on-surface-muted hover:bg-surface')}><Icon>{item.icon}</Icon>{item.label}</button>)}
      </div>

      {createMode === 'material' && <div className="flex flex-col gap-3">
        <label htmlFor="flashcard-material-select" className="font-label text-label-sm text-on-surface">Nguồn trong khóa học và kho học liệu</label>
        <select id="flashcard-material-select" value={selectedMaterial?.id || ''} onChange={(event) => setSelectedMaterialId(event.target.value)} className="rounded-xl border border-outline bg-background p-3 font-body text-body-sm text-on-surface">
          {currentMaterial && <option value={currentMaterial.id}>Bài hiện tại · {currentMaterial.sourceName || currentMaterial.title}</option>}
          {learningMaterials.filter((item) => item.id !== currentMaterial?.id).map((item) => <option key={item.id} value={item.id}>{item.sourceName || item.title}</option>)}
        </select>
        {selectedMaterial && <div className="rounded-xl bg-surface-container p-3"><p className="font-label text-label-sm text-on-surface">{selectedMaterial.title}</p><p className="mt-1 font-body text-body-sm text-on-surface-muted">{selectedMaterial.sourceName}{selectedMaterial.sourceCitation ? ' · ' + selectedMaterial.sourceCitation : ''}</p><MathContent className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap break-words font-body text-[11px] leading-relaxed text-on-surface-muted">{selectedMaterial.text}</MathContent></div>}
        {!selectedMaterial && <p className="rounded-xl bg-surface-container p-3 font-body text-body-sm text-on-surface-muted">Kho học liệu đang tải hoặc chưa có nguồn khớp. Em có thể nhập nội dung hoặc tải tệp lên.</p>}
      </div>}

      {createMode === 'file' && <div className="flex flex-col gap-3">
        <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.epub,.mobi,.txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.html,.css,.xml" className="hidden" onChange={(event) => { addFiles(Array.from(event.target.files || [])); event.target.value = ''; }} />
        <div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(Array.from(event.dataTransfer.files || [])); }} className="rounded-2xl border-2 border-dashed border-outline bg-background p-6 text-center">
          <Icon className="text-3xl text-primary">upload_file</Icon><p className="mt-1 font-title text-title-sm text-on-surface">Tải tài liệu để AI tạo thẻ</p><p className="mt-1 font-body text-body-sm text-on-surface-muted">PDF, Office, ảnh, TXT, EPUB · tối đa 5 tệp và 2,5 MB mỗi lượt</p>
          <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-3 rounded-full border border-outline bg-surface px-4 py-2 font-label text-label-sm text-on-surface">Chọn tệp</button>
        </div>
        {files.length > 0 && <div className="flex flex-wrap gap-2" aria-label="Tệp đã chọn">{files.map((file, fileIndex) => <span key={file.name + fileIndex} className="inline-flex items-center gap-2 rounded-xl border border-outline bg-primary-container px-3 py-2 font-label text-[11px] text-on-primary-container"><Icon>attach_file</Icon><span>{file.name} · {formatFileSize(file.size)}</span><button type="button" onClick={() => setFiles((items) => items.filter((_, itemIndex) => itemIndex !== fileIndex))} aria-label={'Bỏ tệp ' + file.name}>×</button></span>)}</div>}
        <p className="font-body text-[11px] text-on-surface-muted">Tệp được gửi đến Gia sư AI để phân tích. Tạo thẻ từ tệp cần DeepSeek trực tuyến.</p>
      </div>}

      {createMode === 'text' && <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 font-label text-label-sm text-on-surface">Tên nguồn<input maxLength={120} value={sourceTitle} onChange={(event) => setSourceTitle(event.target.value)} className="rounded-xl border border-outline bg-background p-3 font-body text-body-sm" placeholder="Ví dụ: Ghi chú chương Hàm số" /></label>
        <label className="flex flex-col gap-1 font-label text-label-sm text-on-surface">Nội dung cần tạo thẻ<textarea value={contentInput} onChange={(event) => setContentInput(event.target.value.slice(0, 24000))} rows={8} className="rounded-xl border border-outline bg-background p-3 font-body text-body-sm" placeholder="Dán nội dung bài học, ghi chú hoặc công thức vào đây…" /></label>
        <p className="text-right font-body text-[11px] text-on-surface-muted">{contentInput.length.toLocaleString('vi-VN')} / 24.000 ký tự</p>
      </div>}

      <label className="flex flex-col gap-1 font-label text-label-sm text-on-surface">Tên bộ thẻ (có thể để trống)<input maxLength={120} value={deckTitle} onChange={(event) => setDeckTitle(event.target.value)} className="rounded-xl border border-outline bg-background p-3 font-body text-body-sm" placeholder="Tự đặt theo nguồn học" /></label>
      {formNotice && <p role="status" className="rounded-xl border border-error bg-error-container px-3 py-2 font-body text-body-sm text-on-error-container">{formNotice}</p>}
      <div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={generating} onClick={closeCreateForm} className="rounded-full border border-outline px-4 py-2 font-label text-label-sm text-on-surface">Hủy</button><button type="submit" disabled={generating || (createMode === 'file' && files.length === 0) || (createMode === 'text' && contentInput.trim().length < 40) || (createMode === 'material' && !selectedMaterial?.text?.trim())} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 font-label text-label-sm text-on-primary disabled:opacity-50"><Icon>{generating ? 'hourglass_top' : 'auto_awesome'}</Icon>{generating ? 'Đang tạo bộ thẻ…' : 'Tạo 5 flashcard'}</button></div>
    </form>}

    {manualOpen && <form onSubmit={addManualCard} className="flex flex-col gap-3 rounded-2xl border border-outline bg-surface p-4 sm:p-5">
      <h2 className="font-title text-title-md text-on-surface">Thêm một thẻ thủ công</h2>
      <label className="flex flex-col gap-1 font-label text-label-sm text-on-surface">Mặt trước<textarea required maxLength={5000} value={frontInput} onChange={(event) => setFrontInput(event.target.value)} rows={2} className="rounded-xl border border-outline bg-background p-3 font-body text-body-sm" placeholder="Khái niệm hoặc câu hỏi cần nhớ" /></label>
      <label className="flex flex-col gap-1 font-label text-label-sm text-on-surface">Mặt sau<textarea required maxLength={8000} value={backInput} onChange={(event) => setBackInput(event.target.value)} rows={3} className="rounded-xl border border-outline bg-background p-3 font-body text-body-sm" placeholder="Câu trả lời, công thức hoặc lời giải ngắn" /></label>
      <label className="flex flex-col gap-1 font-label text-label-sm text-on-surface">Tên bộ thẻ<input maxLength={100} value={tagInput} onChange={(event) => setTagInput(event.target.value)} className="rounded-xl border border-outline bg-background p-3 font-body text-body-sm" placeholder="Ví dụ: Toán 11 · Hàm số" /></label>
      <button type="submit" disabled={!frontInput.trim() || !backInput.trim()} className="self-end rounded-full bg-primary px-5 py-2 font-label text-label-sm text-on-primary disabled:opacity-40">Lưu thẻ</button>
    </form>}

    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="font-title text-title-md text-on-surface">Bộ thẻ đã tạo</h2><p className="font-body text-body-sm text-on-surface-muted">Mỗi bộ hiển thị nguồn, cách tạo và các thẻ bên trong.</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm bộ hoặc nội dung thẻ" aria-label="Tìm flashcard" className="min-w-48 rounded-full border border-outline bg-surface px-4 py-2 font-body text-body-sm" />
        <div className="inline-flex rounded-full bg-surface-container p-1"><button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')} className={'rounded-full px-3 py-1.5 font-label text-label-sm ' + (filter === 'all' ? 'bg-primary text-on-primary' : 'text-on-surface-muted')}>Tất cả</button><button type="button" aria-pressed={filter === 'due'} onClick={() => setFilter('due')} className={'rounded-full px-3 py-1.5 font-label text-label-sm ' + (filter === 'due' ? 'bg-primary text-on-primary' : 'text-on-surface-muted')}>Cần ôn</button></div>
      </div>
    </div>

    {visibleDecks.length ? <div className="flex flex-col gap-4">{visibleDecks.map((deck) => <article key={deck.id} className="overflow-hidden rounded-2xl border border-outline bg-surface shadow-sm">
      <header className="flex flex-col gap-4 border-b border-outline bg-surface-container/50 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-primary-container px-2.5 py-1 font-label text-[11px] text-on-primary-container">{SOURCE_LABELS[deck.sourceType] || 'Nguồn học tập'}</span><span className={'rounded-full px-2.5 py-1 font-label text-[11px] ' + (deck.createdBy === 'ai' ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container text-on-surface-muted')}>{deck.createdBy === 'ai' ? '✦ AI tạo' : 'Tự tạo'}</span>{deck.subject && <span className="rounded-full bg-surface-container px-2.5 py-1 font-label text-[11px] text-on-surface-muted">{SUBJECT_META[deck.subject]?.short || deck.subject} {deck.grade ? '· Lớp ' + deck.grade : ''}</span>}</div>
          <h3 className="mt-2 break-words font-title text-title-md text-on-surface">{deck.title}</h3>
          <p className="mt-1 break-words font-body text-body-sm text-on-surface-muted"><strong className="font-label">Nguồn:</strong> {deck.sourceName}{deck.sourceCitation ? ' · ' + deck.sourceCitation : ''}</p>
          <p className="mt-1 font-body text-[11px] text-on-surface-muted">Tạo ngày {formatDate(deck.createdAt)} · {deck.cards.length} thẻ · {deck.rememberedCount} đã nhớ · {deck.dueCount} cần ôn</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => startReview(deck, filter === 'due')} className="rounded-full bg-primary px-4 py-2 font-label text-label-sm text-on-primary">{filter === 'due' ? 'Ôn thẻ đến hạn' : 'Ôn bộ thẻ'}</button><button type="button" onClick={() => deleteDeck(deck)} aria-label={'Xóa bộ ' + deck.title} className="rounded-full border border-outline bg-surface px-3 py-2 font-label text-label-sm text-error">Xóa</button></div>
      </header>
      <ol className="divide-y divide-outline/70">{deck.cards.map((item, cardIndex) => <li key={item.id} className="flex gap-3 p-4 sm:px-5">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container font-mono text-[11px] text-on-surface-muted">{cardIndex + 1}</span>
        <div className="min-w-0 flex-1"><MathContent className="font-title text-title-sm text-on-surface">{item.front}</MathContent><details className="mt-2"><summary className="w-fit cursor-pointer font-label text-[11px] text-primary">Xem mặt sau</summary><MathContent className="mt-2 rounded-xl bg-primary-container/50 p-3 font-body text-body-sm text-on-surface">{item.back}</MathContent></details></div>
        <span className={'h-fit shrink-0 rounded-full px-2 py-1 font-label text-[10px] ' + (item.status === 'remembered' && !isDue(item, now) ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container')}>{item.status === 'remembered' && !isDue(item, now) ? 'Đã nhớ' : item.status === 'review' ? 'Ôn lại' : 'Mới'}</span>
      </li>)}</ol>
    </article>)}</div> : <div className="rounded-2xl border border-dashed border-outline bg-surface p-8 text-center">
      <Icon className="text-4xl text-primary">{cards.length ? 'event_available' : 'style'}</Icon><h2 className="mt-2 font-title text-title-md text-on-surface">{search ? 'Không tìm thấy bộ thẻ phù hợp' : cards.length ? 'Chưa có bộ thẻ đến hạn' : 'Thư viện đang trống'}</h2><p className="mx-auto mt-1 max-w-lg font-body text-body-sm text-on-surface-muted">{search ? 'Thử từ khóa khác hoặc xóa nội dung tìm kiếm.' : cards.length ? 'Các thẻ đã nhớ sẽ xuất hiện khi đến lịch. Chuyển sang “Tất cả” để xem các bộ khác.' : 'Tạo bộ từ bài học trong EduMind, tải tài liệu lên hoặc dán nội dung của em.'}</p>{!cards.length && <button type="button" onClick={() => { setCreateOpen(true); setManualOpen(false); }} className="mt-4 rounded-full bg-primary px-4 py-2 font-label text-label-sm text-on-primary">Tạo bộ thẻ đầu tiên</button>}
    </div>}
  </section>;
}
