import React, { useEffect, useRef, useState } from 'react';
import { MathContent } from './MathContent.jsx';

const Icon = ({ children, className = '' }) => <span className={`material-symbols-outlined ${className}`.trim()} aria-hidden="true">{children}</span>;

function formatAssistantText(text) {
  return String(text ?? '').split(/(\*\*[\s\S]+?\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>
      : part
  );
}

export function AiPanel({ open, onClose, messages, setMessages, onSend, onQuickAction, apiKey, onSaveApiKey, context }) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('socratic');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftKey, setDraftKey] = useState(apiKey);
  const [sending, setSending] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const returnFocusRef = useRef(null);
  const fileInputRef = useRef(null);
  const [attachments, setAttachments] = useState([]);
  const [rendered, setRendered] = useState(open);
  const [exiting, setExiting] = useState(false);

  useEffect(() => { setDraftKey(apiKey); }, [apiKey]);
  useEffect(() => {
    if (open) {
      setRendered(true);
      setExiting(false);
      return undefined;
    }
    if (!rendered) return undefined;
    setExiting(true);
    const timer = window.setTimeout(() => { setRendered(false); setExiting(false); }, 190);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, sending]);
  useEffect(() => {
    if (!open) return undefined;
    returnFocusRef.current = document.activeElement;
    if (window.matchMedia('(min-width: 768px)').matches) inputRef.current?.focus();
    return () => {
      if (returnFocusRef.current instanceof HTMLElement && returnFocusRef.current.isConnected) {
        returnFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [open]);
  useEffect(() => {
    const textarea = inputRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
  }, [input]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);
  if (!rendered) return null;

  const submit = async (event) => {
    event.preventDefault();
    const value = input.trim();
    if ((!value && attachments.length === 0) || sending) return;
    const messageText = value || 'Phân tích tài liệu đính kèm giúp mình nhé!';
    const files = [...attachments];
    setInput('');
    setAttachments([]);
    setMessages((current) => [...current, { role: 'user', text: messageText, attachments: files }]);
    setSending(true);
    try {
      const promptWithFiles = files.length ? `${messageText}\n\nTên tệp đính kèm: ${files.join(', ')}. Lưu ý: hiện hệ thống chỉ nhận diện tên tệp, chưa trích xuất nội dung tệp.` : messageText;
      const reply = await onSend(promptWithFiles, mode);
      setMessages((current) => [...current, { role: 'assistant', text: reply }]);
    } catch {
      setMessages((current) => [...current, { role: 'assistant', text: 'Đã xảy ra lỗi khi xử lý yêu cầu. Em hãy thử lại.' }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const quick = async (action, label) => {
    if (sending) return;
    setMessages((current) => [...current, { role: 'user', text: label }]);
    setSending(true);
    try {
      await onQuickAction(action, label);
    } catch {
      setMessages((current) => [...current, { role: 'assistant', text: 'Mình chưa xử lý được yêu cầu này. Em thử lại nhé.' }]);
    } finally {
      setSending(false);
    }
  };

  return <>
    <button type="button" className={`ai-overlay fixed inset-0 z-40 ${exiting?'is-exiting':''}`} onClick={onClose} aria-label="Đóng bảng Gia sư AI" tabIndex={open?0:-1} />
    <aside className={`ai-panel fixed inset-y-0 right-0 z-50 ${expanded?'w-full':'w-full sm:w-[460px]'} ${exiting?'is-exiting':''} bg-surface border-l border-outline-strong flex flex-col shadow-2xl transition-[width]`} role="complementary" aria-label="Gia sư AI" aria-hidden={!open}>
      <header className="ai-header px-4 py-3 border-b border-outline flex items-center justify-between gap-2 bg-surface">
        <div className="ai-brand flex items-center gap-3"><span className="ai-brand-icon"><Icon>auto_awesome</Icon></span><div><h2 className="font-title text-title-md text-on-surface">Gia sư AI</h2><p className="ai-brand-caption"><span/>Sẵn sàng đồng hành cùng em</p></div></div>
        <div className="ai-header-actions flex items-center gap-1"><button onClick={()=>setSettingsOpen((open)=>!open)} className="rounded-full p-2 text-on-surface-muted hover:bg-surface-container" aria-label="Cài đặt Gemini API"><Icon>key</Icon></button><button onClick={()=>setExpanded((value)=>!value)} className="rounded-full p-2 text-on-surface-muted hover:bg-surface-container" aria-label={expanded?'Thu nhỏ bảng Gia sư AI':'Mở rộng bảng Gia sư AI'}><Icon>{expanded?'close_fullscreen':'open_in_full'}</Icon></button><button onClick={onClose} className="rounded-full p-2 text-on-surface-muted hover:bg-surface-container" aria-label="Đóng Gia sư AI"><Icon>close</Icon></button></div>
      </header>
      {settingsOpen && <div className="ai-settings px-4 py-3 bg-surface-sidebar border-b border-outline flex flex-col gap-2"><label className="font-label text-label-sm text-on-surface">Kết nối Gemini API (tùy chọn)</label><p className="font-body text-[11px] text-on-surface-muted">Khóa API chỉ lưu trong phiên trình duyệt hiện tại. Không chia sẻ khóa này với người khác.</p><div className="flex gap-2"><input type="password" value={draftKey} onChange={(event)=>setDraftKey(event.target.value)} placeholder="Nhập Gemini API key" className="min-w-0 flex-1 rounded-md bg-surface border border-outline px-2.5 py-2 font-mono text-xs text-on-surface"/><button onClick={()=>{onSaveApiKey(draftKey);setSettingsOpen(false);}} className="rounded-md bg-primary text-on-primary px-3 py-2 font-label text-label-sm">Lưu</button></div><button onClick={()=>{setDraftKey('');onSaveApiKey('');}} className="self-start font-label text-label-sm text-error hover:underline">Dùng Offline</button></div>}
      <div className="ai-context-bar px-4 py-2 bg-surface-sidebar border-b border-outline flex items-center justify-between gap-2 font-body text-body-sm text-on-surface-muted"><span><Icon>menu_book</Icon><span className="truncate">{context}</span></span><span className={`ai-mode-badge shrink-0 rounded-full px-2 py-0.5 text-[10px] ${apiKey?'bg-success-container text-on-success-container':'bg-surface-container text-on-surface-muted'}`}><i/>{apiKey?'Đã kết nối':'Chế độ ngoại tuyến'}</span></div>
      <div className="ai-chat-list flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-3.5 bg-background" aria-live="polite" aria-busy={sending}>
        {messages.length===0 && <div className="ai-empty-state my-auto py-4 flex flex-col items-center text-center gap-4 max-w-lg mx-auto w-full"><span className="ai-welcome-icon"><Icon>auto_awesome</Icon></span><div><p className="ai-eyebrow">MÌNH CÙNG HỌC NHÉ</p><h3 className="font-headline text-headline-md text-on-surface">Em đang vướng chỗ nào?</h3><p className="ai-welcome-copy">Hỏi thoải mái về bài đang học. Gia sư sẽ giải thích từng bước, theo nhịp của em.</p></div><div className="ai-suggestions grid grid-cols-2 gap-2 w-full"><button type="button" disabled={sending} onClick={()=>quick('socratic','Gợi mở tư duy cho bài hiện tại')} className="ai-suggestion"><span><Icon>psychology</Icon></span><span><strong>Gợi mở tư duy</strong><small>Học bằng câu hỏi</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button><button type="button" disabled={sending} onClick={()=>quick('quiz','Tạo một câu hỏi luyện tập')} className="ai-suggestion"><span><Icon>quiz</Icon></span><span><strong>Luyện nhanh</strong><small>Thử một câu hỏi</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button><button type="button" disabled={sending} onClick={()=>quick('flashcard','Tạo flashcard cho bài hiện tại')} className="ai-suggestion"><span><Icon>style</Icon></span><span><strong>Tạo Flashcard</strong><small>Ôn ý chính</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button><button type="button" disabled={sending} onClick={()=>quick('simulation','Minh họa trên mô phỏng')} className="ai-suggestion"><span><Icon>tune</Icon></span><span><strong>Mở mô phỏng</strong><small>Học bằng hình ảnh</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button></div><p className="ai-privacy-note"><Icon>lightbulb</Icon> Mẹo: kể mình biết em đã thử làm đến đâu nhé.</p></div>}
        {messages.map((message,index)=><div key={`${message.role}-${index}`} className={`ai-message ${message.role==='user'?'ai-message-user':'ai-message-assistant'}`}><p className="ai-message-author">{message.role==='user'?'Em':'Gia sư EduMind'}</p>{message.attachments?.length>0&&<div className="mb-2 flex flex-wrap gap-1">{message.attachments.map((name,fileIndex)=><span key={`${name}-${fileIndex}`} className="inline-flex items-center gap-1 rounded-md bg-black/10 px-2 py-1 text-[10px]"><Icon>attach_file</Icon>{name}</span>)}</div>}<MathContent className="font-body text-body-sm whitespace-pre-wrap leading-relaxed">{message.role==='assistant'?formatAssistantText(message.text):message.text}</MathContent></div>)}
        {sending && <div className="ai-thinking self-start rounded-xl bg-surface border border-outline p-3.5 font-body text-body-sm text-on-surface-muted" role="status"><span className="ai-thinking-dots"><i/><i/><i/></span>Gia sư đang suy nghĩ</div>}
        <div ref={bottomRef}/>
      </div>
      <div className="ai-composer-dock p-3 border-t border-outline bg-surface flex flex-col gap-2 max-w-3xl mx-auto w-full">
        {attachments.length>0&&<div className="flex flex-wrap gap-1.5" aria-label="Tệp đã đính kèm">{attachments.map((name,index)=><span key={`${name}-${index}`} className="inline-flex items-center gap-1 rounded-full bg-primary-container text-on-primary-container px-2.5 py-1 font-label text-[10px]"><Icon>attach_file</Icon><span className="max-w-40 truncate">{name}</span><button type="button" onClick={()=>setAttachments((items)=>items.filter((_,i)=>i!==index))} className="ml-1 hover:text-error" aria-label={`Xóa tệp ${name}`}>×</button></span>)}</div>}
        <div className="ai-mode-row"><label className="font-label text-label-sm text-on-surface-muted" htmlFor="ai-mode-select">Hướng trả lời</label><select id="ai-mode-select" value={mode} onChange={(event)=>setMode(event.target.value)} className="ai-mode-select rounded-md bg-surface-container border border-outline px-3 py-2 font-label text-label-sm text-on-surface"><option value="socratic">Gợi mở Socratic</option><option value="step">Giải thích từng bước</option><option value="quiz">Tạo bộ câu hỏi</option><option value="flashcard">Tạo Flashcard</option><option value="sim-demo">Minh họa mô phỏng</option></select></div>
        <form onSubmit={submit} className="ai-composer"><textarea ref={inputRef} rows={1} value={input} disabled={sending} onChange={(event)=>setInput(event.target.value)} onKeyDown={(event)=>{if(event.key==='Enter'&&!event.shiftKey&&!event.nativeEvent.isComposing){event.preventDefault();event.currentTarget.form?.requestSubmit();}}} placeholder="Hỏi về bài em đang học…" aria-label="Câu hỏi dành cho Gia sư AI" className="ai-textarea"/><input ref={fileInputRef} type="file" multiple accept="image/*,.pdf,.doc,.docx,.txt,.md" className="hidden" onChange={(event)=>{const names=Array.from(event.target.files||[]).map((file)=>file.name);setAttachments((current)=>[...current,...names]);event.target.value='';}}/><div className="ai-composer-actions"><button type="button" onClick={()=>fileInputRef.current?.click()} className="ai-attach-button" title="Đính kèm tài liệu hoặc ảnh" aria-label="Đính kèm tài liệu hoặc ảnh"><Icon>attach_file</Icon></button><span className="ai-composer-hint">Enter gửi <i/> Shift + Enter xuống dòng</span><button disabled={(!input.trim()&&attachments.length===0)||sending} type="submit" className="ai-send-button">{sending?<><Icon>hourglass_top</Icon> Đang gửi</>:<><Icon>send</Icon> Gửi</>}</button></div></form>
        {attachments.length>0&&<p className="ai-attachment-note">Tệp hiện chỉ được ghi nhận tên; Gia sư AI chưa đọc nội dung tệp.</p>}
      </div>
    </aside>
  </>;
}
