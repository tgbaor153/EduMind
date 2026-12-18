import React, { useEffect, useRef, useState } from 'react';
import { MathContent } from './MathContent.jsx';

const Icon = ({ children, className = '' }) => <span className={`material-symbols-outlined ${className}`.trim()} aria-hidden="true">{children}</span>;
const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_BYTES = Math.floor(2.5 * 1024 * 1024);

function formatAssistantText(text) {
  return stripLegacySourceLabels(text).split(/(\*\*[\s\S]+?\*\*)/g).map((part, index) => (
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>
      : part
  ));
}

function stripLegacySourceLabels(text) {
  return String(text ?? '').replace(/^\s*\[(?:ngoài kho học liệu|trong kho học liệu|kiến thức tham khảo ngoài kho)\]\s*/gim, '');
}

function attachmentName(attachment) {
  return typeof attachment === 'string' ? attachment : attachment?.name || 'Tệp đính kèm';
}

function formatFileSize(bytes = 0) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AiPanel({
  open,
  onClose,
  messages,
  setMessages,
  onSend,
  onQuickAction,
  context,
  conversations = [],
  activeConversationId,
  onNewConversation,
  onSelectConversation,
  aiConnectionStatus = 'offline',
  aiConnectionError = '',
  accountConnected = false,
}) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('answer');
  const [sending, setSending] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [attachmentNotice, setAttachmentNotice] = useState('');
  const [rendered, setRendered] = useState(open);
  const [exiting, setExiting] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const returnFocusRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const addFiles = (incoming) => {
    const nextFiles = [...attachments];
    const notices = [];
    for (const file of incoming) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      const supported = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'epub', 'mobi', 'txt', 'md', 'csv', 'json', 'js', 'jsx', 'ts', 'tsx', 'py', 'html', 'css', 'xml'].includes(ext);
      if (!supported) { notices.push(`${file.name}: định dạng chưa hỗ trợ.`); continue; }
      if (nextFiles.length >= MAX_ATTACHMENTS) { notices.push('Mỗi lượt gửi tối đa 5 tệp.'); break; }
      if (nextFiles.reduce((total, item) => total + item.size, file.size) > MAX_ATTACHMENT_BYTES) {
        notices.push('Tổng dung lượng tệp tối đa 2,5 MB mỗi lượt.');
        continue;
      }
      nextFiles.push(file);
    }
    setAttachments(nextFiles);
    setAttachmentNotice(notices.join(' '));
  };

  const submit = async (event) => {
    event.preventDefault();
    const value = input.trim();
    if ((!value && attachments.length === 0) || sending) return;
    const messageText = value || 'Phân tích tệp đính kèm giúp em nhé.';
    const files = [...attachments];
    const attachmentMetadata = files.map((file) => ({ name: file.name, size: file.size, type: file.type }));
    const history = messages.slice(-12).map((message) => ({
      role: message.role,
      text: stripLegacySourceLabels(message.text),
      attachments: message.attachments || [],
    }));
    setInput('');
    setAttachments([]);
    setAttachmentNotice('');
    setMessages((current) => [...current, { role: 'user', text: messageText, attachments: attachmentMetadata }]);
    setSending(true);
    try {
      const result = await onSend(messageText, mode, { history, files });
      const answer = typeof result === 'string' ? result : result?.text || 'Mình chưa tạo được câu trả lời. Em thử gửi lại nhé.';
      const uploadedFiles = typeof result === 'object' ? result?.uploadedFiles || [] : [];
      setMessages((current) => {
        const next = [...current];
        const lastUserIndex = next.map((message) => message.role).lastIndexOf('user');
        if (lastUserIndex >= 0 && uploadedFiles.length) {
          const userMessage = next[lastUserIndex];
          const filesByName = new Map();
          uploadedFiles.forEach((file) => filesByName.set(file.name, [...(filesByName.get(file.name) || []), file]));
          next[lastUserIndex] = {
            ...userMessage,
            attachments: (userMessage.attachments || []).map((item) => {
              const uploaded = filesByName.get(attachmentName(item))?.shift();
              return uploaded ? { ...item, deepseekFileId: uploaded.deepseekFileId, deepseekExpiresAt: uploaded.deepseekExpiresAt } : item;
            }),
          };
        }
        return [...next, { role: 'assistant', text: answer }];
      });
    } catch {
      setMessages((current) => [...current, { role: 'assistant', text: 'Mình chưa xử lý được yêu cầu. Em thử lại nhé.' }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const quick = async (action, label) => {
    if (sending) return;
    const history = messages.slice(-12).map((message) => ({ role: message.role, text: stripLegacySourceLabels(message.text), attachments: message.attachments || [] }));
    setMessages((current) => [...current, { role: 'user', text: label }]);
    setSending(true);
    try {
      const result = await onQuickAction(action, label, history);
      if (typeof result === 'string') setMessages((current) => [...current, { role: 'assistant', text: result }]);
    } catch {
      setMessages((current) => [...current, { role: 'assistant', text: 'Mình chưa xử lý được yêu cầu này. Em thử lại nhé.' }]);
    } finally {
      setSending(false);
    }
  };

  const orderedConversations = [...conversations].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  const selectConversation = (id) => {
    onSelectConversation?.(id);
    setInput('');
    setAttachments([]);
    setAttachmentNotice('');
    if (!expanded || !window.matchMedia('(min-width: 768px)').matches) setHistoryOpen(false);
  };
  const startNewConversation = () => {
    onNewConversation?.();
    setInput('');
    setAttachments([]);
    setAttachmentNotice('');
    setMode('answer');
    if (!expanded || !window.matchMedia('(min-width: 768px)').matches) setHistoryOpen(false);
  };
  const historyItems = orderedConversations.map((conversation) => <button key={conversation.id} type="button" disabled={sending} onClick={() => selectConversation(conversation.id)} className={`ai-history-item ${conversation.id === activeConversationId ? 'is-active' : ''}`} title={conversation.title || 'Cuộc trò chuyện mới'}>
    <strong>{conversation.title || 'Cuộc trò chuyện mới'}</strong>
    <small>{conversation.messages?.at(-1)?.text || 'Chưa có tin nhắn'}</small>
  </button>);
  const statusLabel = aiConnectionStatus === 'connecting'
    ? 'Đang kết nối DeepSeek'
    : aiConnectionStatus === 'ready'
      ? 'DeepSeek đã kiểm tra'
      : aiConnectionStatus === 'error'
        ? 'Đang dùng ngoại tuyến'
        : accountConnected ? 'Chế độ ngoại tuyến' : 'Ngoại tuyến · đăng nhập để kết nối';

  return <>
    <button type="button" className={`ai-overlay fixed inset-0 z-40 ${exiting ? 'is-exiting' : ''}`} onClick={onClose} aria-label="Đóng bảng Gia sư AI" tabIndex={open ? 0 : -1} />
    <aside className={`ai-panel fixed inset-y-0 right-0 z-50 ${expanded ? 'w-full' : 'w-full sm:w-[460px]'} ${exiting ? 'is-exiting' : ''} bg-surface border-l border-outline-strong flex flex-col shadow-2xl transition-[width]`} role="complementary" aria-label="Gia sư AI" aria-hidden={!open}>
      <header className="ai-header px-4 py-3 border-b border-outline flex items-center justify-between gap-2 bg-surface">
        <div className="ai-brand flex items-center gap-3">
          <span className="ai-brand-icon"><Icon>auto_awesome</Icon></span>
          <div><h2 className="font-title text-title-md text-on-surface">Gia sư AI</h2><p className="ai-brand-caption"><span/>{accountConnected ? 'Nhớ bài học và tiến độ của em' : 'Học cùng em, kể cả khi ngoại tuyến'}</p></div>
        </div>
        <div className="ai-header-actions flex items-center gap-1">
          <button type="button" onClick={startNewConversation} disabled={sending} className="rounded-full p-2 text-on-surface-muted hover:bg-surface-container" aria-label="Bắt đầu cuộc trò chuyện mới" title="Cuộc trò chuyện mới"><Icon>add_comment</Icon></button>
          {!expanded && <button type="button" onClick={() => setHistoryOpen((value) => !value)} className={`ai-window-history-trigger rounded-full p-2 text-on-surface-muted hover:bg-surface-container ${historyOpen ? 'is-active' : ''}`} aria-label={historyOpen ? 'Đóng lịch sử chat' : 'Mở lịch sử chat'} aria-expanded={historyOpen} aria-controls="ai-history-popup" title="Lịch sử chat"><Icon>history</Icon></button>}
          <button type="button" onClick={() => setExpanded((value) => !value)} className="rounded-full p-2 text-on-surface-muted hover:bg-surface-container" aria-label={expanded ? 'Thu nhỏ bảng Gia sư AI' : 'Mở rộng bảng Gia sư AI'}><Icon>{expanded ? 'close_fullscreen' : 'open_in_full'}</Icon></button>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-on-surface-muted hover:bg-surface-container" aria-label="Đóng Gia sư AI"><Icon>close</Icon></button>
        </div>
      </header>

      <div className={`ai-workspace ${expanded ? 'ai-workspace-fullscreen' : 'ai-workspace-window'}`}>
        {expanded ? <>
          <aside id="ai-history-sidebar" className={`ai-history-sidebar ai-fullscreen-history ${historyOpen ? '' : 'is-collapsed'}`} aria-label="Lịch sử trò chuyện">
            <div className="ai-history-topbar">
              {historyOpen && <div className="ai-history-heading"><Icon>history</Icon><h3>Lịch sử chat</h3></div>}
              <button type="button" onClick={() => setHistoryOpen((value) => !value)} className="ai-history-toggle" aria-label={historyOpen ? 'Thu gọn thanh lịch sử chat' : 'Mở thanh lịch sử chat'} aria-expanded={historyOpen} aria-controls="ai-history-sidebar" title={historyOpen ? 'Thu gọn lịch sử' : 'Mở lịch sử'}><Icon>{historyOpen ? 'left_panel_close' : 'left_panel_open'}</Icon></button>
            </div>
            <button type="button" onClick={startNewConversation} disabled={sending} className="ai-history-new" aria-label="Cuộc trò chuyện mới" title="Cuộc trò chuyện mới"><Icon>add</Icon><span className="ai-sidebar-new-label">Cuộc trò chuyện mới</span></button>
            <div className="ai-history-list" aria-label="Các cuộc trò chuyện">
              {historyItems}
              {orderedConversations.length === 0 && <p className="ai-history-empty">Các cuộc trò chuyện mới sẽ xuất hiện ở đây.</p>}
            </div>
            <p className="ai-history-footer">Lịch sử được lưu trong hồ sơ học tập của tài khoản này.</p>
          </aside>
          {historyOpen && <button type="button" className="ai-history-mobile-backdrop" onClick={() => setHistoryOpen(false)} aria-label="Đóng thanh lịch sử chat" />}
        </> : historyOpen && <>
          <button type="button" className="ai-history-popup-backdrop" onClick={() => setHistoryOpen(false)} aria-label="Đóng lịch sử chat" />
          <aside id="ai-history-popup" className="ai-history-popup" aria-label="Lịch sử trò chuyện">
            <div className="ai-history-popup-header"><div className="ai-history-heading"><Icon>history</Icon><h3>Lịch sử chat</h3></div><button type="button" onClick={() => setHistoryOpen(false)} aria-label="Đóng lịch sử chat"><Icon>close</Icon></button></div>
            <button type="button" onClick={startNewConversation} disabled={sending} className="ai-history-new" aria-label="Cuộc trò chuyện mới"><Icon>add</Icon><span>Cuộc trò chuyện mới</span></button>
            <div className="ai-history-list" aria-label="Các cuộc trò chuyện">
              {historyItems}
              {orderedConversations.length === 0 && <p className="ai-history-empty">Các cuộc trò chuyện mới sẽ xuất hiện ở đây.</p>}
            </div>
            <p className="ai-history-footer">Lịch sử được lưu trong hồ sơ học tập của tài khoản này.</p>
          </aside>
        </>}

        <div className="ai-chat-column">
          <div className="ai-context-bar px-4 py-2 bg-surface-sidebar border-b border-outline flex items-center justify-between gap-2 font-body text-body-sm text-on-surface-muted">
            <span><Icon>menu_book</Icon><span className="truncate">{context}</span></span>
            <span className={`ai-mode-badge shrink-0 rounded-full px-2 py-0.5 text-[10px] ${aiConnectionStatus === 'ready' ? 'bg-success-container text-on-success-container' : 'bg-surface-container text-on-surface-muted'}`}><i/>{statusLabel}</span>
          </div>

      <div className="ai-chat-list flex flex-1 flex-col gap-3.5 overflow-y-auto bg-background p-4 sm:p-5" aria-live="polite" aria-busy={sending}>
        {messages.length === 0 && <div className="ai-empty-state my-auto flex w-full max-w-lg flex-col items-center gap-4 py-4 text-center mx-auto">
          <span className="ai-welcome-icon"><Icon>auto_awesome</Icon></span>
          <div><p className="ai-eyebrow">MÌNH CÙNG HỌC NHÉ</p><h3 className="font-headline text-headline-md text-on-surface">Em muốn hỏi gì?</h3><p className="ai-welcome-copy">Hỏi tự do, gửi tệp hoặc nhờ Gia sư tìm đúng bài trong kho học liệu. Tiến độ và lịch sử chat giúp câu trả lời hợp với em hơn.</p></div>
          <div className="ai-suggestions grid w-full grid-cols-2 gap-2">
            <button type="button" disabled={sending} onClick={() => quick('socratic', 'Gợi mở tư duy cho bài hiện tại')} className="ai-suggestion"><span><Icon>psychology</Icon></span><span><strong>Gợi mở tư duy</strong><small>Học bằng câu hỏi</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button>
            <button type="button" disabled={sending} onClick={() => quick('quiz', 'Tạo bộ câu hỏi luyện tập cho bài hiện tại')} className="ai-suggestion"><span><Icon>quiz</Icon></span><span><strong>Luyện tập</strong><small>Tạo bộ câu hỏi</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button>
            <button type="button" disabled={sending} onClick={() => quick('flashcard', 'Tạo flashcard cho bài hiện tại')} className="ai-suggestion"><span><Icon>style</Icon></span><span><strong>Tạo Flashcard</strong><small>Ôn ý chính</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button>
            <button type="button" disabled={sending} onClick={() => quick('simulation', 'Minh họa trên mô phỏng')} className="ai-suggestion"><span><Icon>tune</Icon></span><span><strong>Mở mô phỏng</strong><small>Học bằng hình ảnh</small></span><Icon className="ai-suggestion-arrow">arrow_forward</Icon></button>
          </div>
          <p className="ai-privacy-note"><Icon>lightbulb</Icon> Em có thể trả lời câu hỏi rồi bấm Gửi để nhận góp ý.</p>
        </div>}
        {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`ai-message ${message.role === 'user' ? 'ai-message-user' : 'ai-message-assistant'}`}>
          <p className="ai-message-author">{message.role === 'user' ? 'Em' : 'Gia sư EduMind'}</p>
          {message.attachments?.length > 0 && <div className="mb-2 flex flex-wrap gap-1">{message.attachments.map((file, fileIndex) => <span key={`${attachmentName(file)}-${fileIndex}`} className="inline-flex max-w-full items-center gap-1 rounded-md bg-black/10 px-2 py-1 text-[10px]"><Icon>attach_file</Icon><span className="truncate">{attachmentName(file)}</span></span>)}</div>}
          <MathContent className="whitespace-pre-wrap font-body text-body-sm leading-relaxed">{message.role === 'assistant' ? formatAssistantText(message.text) : message.text}</MathContent>
        </div>)}
        {sending && <div className="ai-thinking self-start rounded-xl border border-outline bg-surface p-3.5 font-body text-body-sm text-on-surface-muted" role="status"><span className="ai-thinking-dots"><i/><i/><i/></span>Gia sư đang suy nghĩ</div>}
        <div ref={bottomRef}/>
      </div>

      <div className="ai-composer-dock mx-auto flex w-full max-w-3xl flex-col gap-2 border-t border-outline bg-surface p-3">
        {aiConnectionStatus === 'error' && aiConnectionError && <p className="ai-connection-note" role="status">{aiConnectionError}</p>}
        {attachments.length > 0 && <div className="flex flex-wrap gap-1.5" aria-label="Tệp đã đính kèm">{attachments.map((file, index) => <span key={`${file.name}-${index}`} className="ai-file-chip inline-flex max-w-full items-center gap-1 rounded-xl border border-outline bg-primary-container px-2.5 py-1.5 font-label text-[10px] text-on-primary-container"><Icon>attach_file</Icon><span className="max-w-40 truncate">{file.name} · {formatFileSize(file.size)}</span><button type="button" onClick={() => setAttachments((items) => items.filter((_, i) => i !== index))} className="ml-1" aria-label={`Xóa tệp ${file.name}`}>×</button></span>)}</div>}
        <div className="ai-lesson-summary-row"><button type="button" disabled={sending} onClick={() => quick('lesson-summary', 'Tóm tắt bài này')} className="ai-lesson-summary-button"><Icon>summarize</Icon><span><strong>Tóm tắt bài này</strong><small>Đối chiếu bài đang mở với kho RAG</small></span></button><span className="ai-free-chat-hint">Chat tự do · không giới hạn theo bài đang mở</span></div>
        <div className="ai-mode-row"><label className="font-label text-label-sm text-on-surface-muted" htmlFor="ai-mode-select">Hướng trả lời</label><select id="ai-mode-select" value={mode} disabled={sending} onChange={(event) => setMode(event.target.value)} className="ai-mode-select rounded-md border border-outline bg-surface-container px-3 py-2 font-label text-label-sm text-on-surface"><option value="answer">Trả lời tự do</option><option value="socratic">Gợi mở Socratic</option><option value="step">Giải thích từng bước</option><option value="quiz">Tạo bộ câu hỏi</option><option value="flashcard">Tạo Flashcard</option><option value="sim-demo">Minh họa mô phỏng</option></select></div>
        <form onSubmit={submit} className="ai-composer" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(Array.from(event.dataTransfer.files || [])); }}>
          <textarea ref={inputRef} rows={1} value={input} disabled={sending} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder="Hỏi hoặc nhập câu trả lời…" aria-label="Câu hỏi dành cho Gia sư AI" className="ai-textarea" />
          <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.epub,.mobi,.txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.html,.css,.xml" className="hidden" onChange={(event) => { addFiles(Array.from(event.target.files || [])); event.target.value = ''; }} />
          <div className="ai-composer-actions"><button type="button" onClick={() => fileInputRef.current?.click()} disabled={sending} className="ai-attach-button" title="Đính kèm tài liệu hoặc ảnh" aria-label="Đính kèm tài liệu hoặc ảnh"><Icon>attach_file</Icon></button><span className="ai-composer-hint">Enter gửi <i/> Shift + Enter xuống dòng</span><button disabled={(!input.trim() && attachments.length === 0) || sending} type="submit" className="ai-send-button">{sending ? <><Icon>hourglass_top</Icon> Đang gửi</> : <><Icon>send</Icon> Gửi</>}</button></div>
        </form>
        {(attachmentNotice || attachments.length > 0) && <p className="ai-attachment-note" role="status">{attachmentNotice || (accountConnected ? 'Tệp được gửi DeepSeek để phân tích và tự hết hạn sau 24 giờ. Tối đa 2,5 MB mỗi lượt.' : 'Ngoại tuyến chỉ đọc được tệp TXT, MD, CSV và JSON; tệp khác cần DeepSeek trực tuyến.')}</p>}
      </div>
        </div>
      </div>
    </aside>
  </>;
}
