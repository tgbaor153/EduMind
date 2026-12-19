import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CURRICULUM,
  ENGAGING_HOOKS,
  LESSON_CONTENT,
  STORAGE_KEY,
  SUBJECT_META,
} from './data/appData.js';
import { citationForSource, findRagLessonsForQuery, loadRagIndex, resolveRagLesson, retrieveGlobalVerifiedSources, retrieveVerifiedSources, verifiedSourcesForLesson } from './lib/rag.js';
import { supabaseConfigured } from './lib/supabaseConfig.js';
import { Header, Sidebar, MobileNav, Footer, ReminderPopup, ProgressMigrationDialog } from './components/Layout.jsx';
import { HomeView, LessonView, ErrorLogView } from './components/StudyViews.jsx';
import { FlashcardView } from './components/FlashcardView.jsx';
import { RagLibraryView } from './components/RagLibraryView.jsx';
import { GradeOnboardingDialog } from './components/GradeOnboardingDialog.jsx';
import { buildCurriculumFromRag } from './lib/curriculumFromRag.js';
import { ExerciseModal } from './components/ExerciseModal.jsx';
import { AiPanel } from './components/AiPanel.jsx';
import { checkDeepseekConnection, requestDeepseekChat, vercelDeepseekEnabled } from './lib/deepseek.js';

const makeId = (prefix) => prefix + '-' + (globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2, 10));

class ViewErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('EduMind view render failed:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <section role="alert" className="w-full rounded-2xl border border-error bg-error-container p-6 text-on-error-container">
      <h2 className="font-title text-title-md">Không thể mở nội dung trang này</h2>
      <p className="mt-2 font-body text-body-sm">Dữ liệu của em vẫn được giữ nguyên. Hãy quay về trang chủ rồi mở lại mục vừa chọn.</p>
      <details className="mt-3 text-xs"><summary className="cursor-pointer">Chi tiết lỗi</summary><pre className="mt-2 whitespace-pre-wrap break-words">{String(this.state.error?.message || this.state.error)}</pre></details>
      <button type="button" onClick={this.props.onRecover} className="mt-4 rounded-full bg-error px-4 py-2 font-label text-label-sm text-white">Quay về trang chủ</button>
    </section>;
  }
}

function parseGeneratedFlashcards(text) {
  const normalized = String(text || '')
    .replace(/\r/g, '')
    .replace(/\*{1,2}/g, '')
    .replace(/(?:^|\n)\s*(?:[-*]\s*)?(?:\d+[.)]\s*)?MẶT TRƯỚC\s*:\s*/gi, '\n@@FRONT@@\n')
    .replace(/\s*MẶT SAU\s*:\s*/gi, '\n@@BACK@@\n');
  const cards = [];
  const pattern = /@@FRONT@@\s*([\s\S]*?)\s*@@BACK@@\s*([\s\S]*?)(?=\s*@@FRONT@@|$)/gi;
  for (const match of normalized.matchAll(pattern)) {
    const front = match[1].trim();
    const back = match[2].trim();
    if (front && back) cards.push({ front, back });
    if (cards.length === 5) break;
  }
  return cards;
}
function offlineSourceReply(sources, ragLesson) {
  const sourceReferences = sources.slice(0, 2)
    .map((source, index) => `[${index + 1}] ${citationForSource(source)}`)
    .join(' · ');
  const offlineNote = '\n\n_(Gia sư AI trực tuyến chưa kết nối; câu trả lời đang dùng nội dung có sẵn trong bài học và kho học liệu.)_';
  if (ragLesson) {
    const stepsText = (ragLesson.steps || [])
      .map((s, i) => `- **Bước ${i + 1} (${s.title}):** ${s.text}`)
      .join('\n');
    const noteText = ragLesson.misconceptions?.length
      ? `\n\n**Lưu ý tránh nhầm:** ${ragLesson.misconceptions[0]}`
      : '';
    return `**${ragLesson.lessonTitle}**\n${ragLesson.coreIdea}\n\n**Ví dụ thực tế:** ${ragLesson.realWorldExample}\n\n${stepsText}${noteText}\n\n**Tham khảo:** ${sourceReferences}${offlineNote}`;
  }
  const excerpts = sources.slice(0, 2).map((source, index) => (
    `**${source.sourceType === 'curated-summary' ? 'Tóm lược kiến thức đã chuẩn hóa' : `Trích đoạn ${index + 1}`}**\n${source.text.trim()}\n\n*Nguồn: ${citationForSource(source)}*`
  ));
  return `Mình tìm thấy nội dung liên quan trong kho học liệu của bài.\n\n${excerpts.join('\n\n')}${offlineNote}`;
}

function getLocalDateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalizeLoadedStreak(prevStreak = 0, lastDate = '') {
  const today = getLocalDateKey(0);
  const yesterday = getLocalDateKey(-1);
  const count = Math.max(0, Number(prevStreak) || 0);
  if (!lastDate || count === 0) return { streak: 0, lastStudyDate: '' };
  if (lastDate === today || lastDate === yesterday) return { streak: count, lastStudyDate: lastDate };
  return { streak: 0, lastStudyDate: '' };
}

function applyStudyActivity(current) {
  const today = getLocalDateKey(0);
  const yesterday = getLocalDateKey(-1);
  const prevCount = Math.max(0, Number(current.streak) || 0);
  if (current.lastStudyDate === today) {
    return { streak: Math.max(1, prevCount), lastStudyDate: today };
  }
  if (current.lastStudyDate === yesterday && prevCount > 0) {
    return { streak: prevCount + 1, lastStudyDate: today };
  }
  return { streak: 1, lastStudyDate: today };
}

function playPomodoroBell() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const now = context.currentTime;
    [880, 1046.5].forEach((freq, idx) => {
      const start = now + idx * 0.22;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(start);
      osc.stop(start + 0.66);
      if (idx === 1) osc.onended = () => context.close();
    });
  } catch { /* Ignore audio playback restrictions. */ }
}

const MAX_SAVED_AI_MESSAGES = 30;
const MAX_AI_CONVERSATIONS = 24;
const MAX_SAVED_AI_MESSAGE_CHARS = 3000;

function aiConversationTitle(messages = []) {
  const firstUserMessage = messages.find((item) => item?.role === 'user' && String(item.text || '').trim());
  const title = String(firstUserMessage?.text || '').replace(/\s+/g, ' ').trim();
  return title ? (title.length > 52 ? title.slice(0, 51) + '…' : title) : 'Cuộc trò chuyện mới';
}

function sanitizeAiMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((item) => item && typeof item === 'object' && (item.role === 'user' || item.role === 'assistant'))
    .slice(-MAX_SAVED_AI_MESSAGES)
    .map((item) => {
      const clean = { role: item.role, text: String(item.text || '').slice(0, MAX_SAVED_AI_MESSAGE_CHARS) };
      if (Array.isArray(item.attachments) && item.attachments.length) {
        clean.attachments = item.attachments
          .filter((file) => file && typeof file === 'object')
          .map((file) => ({
            name: String(file.name || 'tep-dinh-kem'),
            size: typeof file.size === 'number' ? file.size : undefined,
            type: typeof file.type === 'string' ? file.type : undefined,
            ...(typeof file.deepseekFileId === 'string' && /^file-api-[a-zA-Z0-9-]+$/.test(file.deepseekFileId)
              ? { deepseekFileId: file.deepseekFileId }
              : {}),
            ...(typeof file.deepseekExpiresAt === 'string' && Number.isFinite(Date.parse(file.deepseekExpiresAt))
              ? { deepseekExpiresAt: file.deepseekExpiresAt }
              : {}),
          }));
      }
      return clean;
    });
}

function sanitizeAiConversations(conversations) {
  if (!Array.isArray(conversations)) return [];
  return conversations
    .filter((item) => item && typeof item === 'object' && typeof item.id === 'string' && item.id.length <= 120)
    .map((item) => {
      const messages = sanitizeAiMessages(item.messages);
      const createdAt = typeof item.createdAt === 'string' ? item.createdAt : '';
      const updatedAt = typeof item.updatedAt === 'string' ? item.updatedAt : createdAt;
      const savedTitle = String(item.title || '').trim();
      return {
        id: item.id,
        title: savedTitle && savedTitle !== 'Cuộc trò chuyện mới' ? savedTitle.slice(0, 80) : aiConversationTitle(messages),
        createdAt,
        updatedAt,
        messages,
      };
    })
    .sort((left, right) => String(right.updatedAt || '').localeCompare(String(left.updatedAt || '')))
    .slice(0, MAX_AI_CONVERSATIONS);
}

function normalizeSavedState(saved) {
  const themePaletteVersion = 1;
  const defaults = {
    grade: '10',
    defaultGrade: '10',
    subject: 'toan',
    defaultSubject: 'toan',
    onboardingDone: false,
    activeChapterIndex: 0,
    activeLessonIndex: 0,
    activeCourseKey: 'toan:10',
    darkMode: true,
    defaultTheme: 'dark',
    themePaletteVersion,
    streak: 0,
    lastStudyDate: '',
    flashcards: [],
    errorLog: [],
    completedLessons: [],
    masteryMap: {},
    aiMessages: [],
    aiConversations: [],
    activeAiConversationId: '',
  };

  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaults;

  const nextStreak = normalizeLoadedStreak(saved.streak, saved.lastStudyDate);
  const grade = ['10', '11', '12'].includes(String(saved.grade))
    ? String(saved.grade)
    : defaults.grade;
  const defaultGrade = ['10', '11', '12'].includes(String(saved.defaultGrade))
    ? String(saved.defaultGrade)
    : grade;
  const defaultSubject = SUBJECT_META[saved.defaultSubject] && saved.defaultSubject !== 'van'
    ? saved.defaultSubject
    : (SUBJECT_META[saved.subject] && saved.subject !== 'van' ? saved.subject : 'toan');
  const subject = SUBJECT_META[saved.subject] && saved.subject !== 'van' ? saved.subject : 'toan';
  const activeCourseKey = `${subject}:${grade}`;
  const keepActiveLesson = saved.activeCourseKey === activeCourseKey;
  const shouldMigrateToDarkPalette = saved.themePaletteVersion !== themePaletteVersion;
  const defaultTheme = shouldMigrateToDarkPalette
    ? defaults.defaultTheme
    : (['light', 'dark'].includes(saved.defaultTheme) ? saved.defaultTheme : (saved.darkMode ? 'dark' : 'light'));
  const legacyMessages = sanitizeAiMessages(saved.aiMessages);
  let aiConversations = sanitizeAiConversations(saved.aiConversations);
  if (!aiConversations.length && legacyMessages.length) {
    aiConversations = [{
      id: 'chat-legacy',
      title: aiConversationTitle(legacyMessages),
      createdAt: '',
      updatedAt: '',
      messages: legacyMessages,
    }];
  }
  const activeAiConversationId = aiConversations.some((item) => item.id === saved.activeAiConversationId)
    ? saved.activeAiConversationId
    : (aiConversations[0]?.id || '');
  const activeConversationMessages = aiConversations.find((item) => item.id === activeAiConversationId)?.messages || [];

  return {
    ...defaults,
    ...saved,
    ...nextStreak,
    grade,
    defaultGrade,
    defaultSubject,
    defaultTheme,
    themePaletteVersion,
    darkMode: shouldMigrateToDarkPalette ? true : Boolean(saved.darkMode),
    onboardingDone: Boolean(saved.onboardingDone),
    subject,
    activeChapterIndex: keepActiveLesson && Number.isInteger(Number(saved.activeChapterIndex)) && Number(saved.activeChapterIndex) >= 0
      ? Number(saved.activeChapterIndex)
      : 0,
    activeLessonIndex: keepActiveLesson && Number.isInteger(Number(saved.activeLessonIndex)) && Number(saved.activeLessonIndex) >= 0
      ? Number(saved.activeLessonIndex)
      : 0,
    activeCourseKey,
    flashcards: Array.isArray(saved.flashcards)
      ? saved.flashcards.filter((card) => card && !['fc-trig-1', 'fc-trig-2', 'fc-phys-1', 'fc-chem-1', 'fc-lit-1'].includes(card.id))
      : defaults.flashcards,
    errorLog: Array.isArray(saved.errorLog)
      ? saved.errorLog.filter((item) => item && !['err-seed-1', 'err-seed-2', 'err-seed-3'].includes(item.id))
      : defaults.errorLog,
    completedLessons: Array.isArray(saved.completedLessons)
      ? [...new Set(saved.completedLessons.filter((key) => typeof key === 'string' && key.length <= 160))].slice(-500)
      : defaults.completedLessons,
    masteryMap: saved.masteryMap && typeof saved.masteryMap === 'object' && !Array.isArray(saved.masteryMap)
      ? saved.masteryMap
      : {},
    aiMessages: activeConversationMessages.length || aiConversations.length ? activeConversationMessages : legacyMessages,
    aiConversations,
    activeAiConversationId,
  };
}

function applyAccountDefaults(state) {
  const normalized = normalizeSavedState(state);
  const studyDefaultsChanged = normalized.grade !== normalized.defaultGrade || normalized.subject !== normalized.defaultSubject;
  const activeCourseKey = `${normalized.defaultSubject}:${normalized.defaultGrade}`;

  return {
    ...normalized,
    grade: normalized.defaultGrade,
    subject: normalized.defaultSubject,
    activeCourseKey,
    darkMode: normalized.defaultTheme === 'dark',
    ...(studyDefaultsChanged ? { activeChapterIndex: 0, activeLessonIndex: 0 } : {}),
  };
}

function readSavedState(storageKey = STORAGE_KEY) {
  try {
    return normalizeSavedState(JSON.parse(localStorage.getItem(storageKey) || 'null'));
  } catch {
    return normalizeSavedState(null);
  }
}

function createEmptyStudentState() {
  return {
    ...normalizeSavedState(null),
    onboardingDone: false,
    flashcards: [],
    errorLog: [],
    masteryMap: {},
    aiMessages: [],
    aiConversations: [],
    activeAiConversationId: '',
    streak: 0,
    lastStudyDate: '',
  };
}

function getOfflineTutorReply(prompt, mode, subject, grade, latestError, currentLesson, ragLesson) {
  const topic = SUBJECT_META[subject || 'toan'];
  const normalized = prompt.toLocaleLowerCase('vi');
  const lessonTitle = currentLesson || ragLesson?.lessonTitle || 'bài đang học';
  const lessonSteps = (ragLesson?.steps || [])
    .slice(0, 3)
    .map((step, index) => `Bước ${index + 1}: ${step.title ? `${step.title} — ` : ''}${step.text}`)
    .join('\n');
  const groundedSummary = [ragLesson?.coreIdea, lessonSteps].filter(Boolean).join('\n\n');
  if (mode === 'answer') {
    return 'Đang ngoại tuyến nên mình chưa thể trả lời tự do hoặc đọc tệp mới. Kết nối mạng để tiếp tục trò chuyện với Gia sư AI.';
  }
  if (mode === 'step' || normalized.includes('từng bước') || normalized.includes('cách giải')) {
    const explanation = groundedSummary || `Hiện chưa có đoạn học liệu đã xác minh cho **${lessonTitle}** trên thiết bị này. Em hãy mở bài học hoặc kết nối mạng để mình dựa trên đúng nội dung hướng dẫn từng bước.`;
    return `**Gia sư EduMind · ${topic.short} ${grade || ''} · ${lessonTitle}**\n${explanation}${latestError ? `\n\nEm cũng có thể xem lại lỗi đã lưu: ${latestError.title}.` : ''}`;
  }
  if (mode === 'quiz' || normalized.includes('câu hỏi') || normalized.includes('kiểm tra')) {
    const challenge = ragLesson?.interactive?.prompt || ragLesson?.steps?.at(-1)?.text;
    if (!challenge) return `Mình đang ngoại tuyến nên chưa thể tạo một câu hỏi có đáp án đáng tin cậy cho **${topic.short} ${grade || ''} · ${lessonTitle}**. Khi kết nối lại, hãy bấm tạo câu hỏi để nhận bài tập đúng nội dung đang học.`;
    return `**Tự kiểm tra · ${topic.short} ${grade || ''} · ${lessonTitle}**\n${challenge}\n\nEm thử trả lời bằng lời của mình. Khi có kết nối, mình sẽ chấm và giải thích chi tiết.`;
  }
  if (normalized.includes('flashcard') || mode === 'flashcard') {
    return `Mình có thể tạo thẻ ôn tập cho nội dung này. Hãy ghi lại một định nghĩa hoặc công thức trọng tâm, sau đó tự diễn đạt lại bằng lời của mình để kiểm tra mức độ hiểu.`;
  }
  const socratic = ragLesson?.interactive?.prompt || (groundedSummary
    ? `Dựa vào ý chính của bài: ${ragLesson.coreIdea}\n\nEm hãy nói phần nào em chưa chắc để mình cùng phân tích.`
    : `Em đang học **${lessonTitle}**. Hiện thiết bị chưa có học liệu đã xác minh cho bài này; hãy kết nối mạng hoặc gửi đoạn nội dung cần hỏi để mình hỗ trợ chính xác hơn.`);
  return `**Gia sư EduMind · ${topic.short} ${grade || ''} · ${lessonTitle}**\n${socratic}\n\nEm hãy thử trả lời; mình sẽ hướng dẫn tiếp trong phạm vi nội dung đang có.`;
}

export default function App() {
  const [saved, setSaved] = useState(readSavedState);
  const [view, setView] = useState('home');
  const [activeHook, setActiveHook] = useState(0);
  const [hookRevealed, setHookRevealed] = useState(false);
  const [exercise, setExercise] = useState({ open: false, tab: 'quiz' });
  const [aiOpen, setAiOpen] = useState(false);
  const aiMessages = Array.isArray(saved.aiMessages) ? saved.aiMessages : [];
  const setAiMessages = useCallback((updater) => {
    const newConversationId = makeId('chat');
    const timestamp = new Date().toISOString();
    setSaved((current) => {
      const conversations = sanitizeAiConversations(current.aiConversations);
      const conversationId = current.activeAiConversationId || newConversationId;
      const activeConversation = conversations.find((item) => item.id === conversationId);
      const previousMessages = activeConversation?.messages || sanitizeAiMessages(current.aiMessages);
      const nextMessages = sanitizeAiMessages(typeof updater === 'function' ? updater(previousMessages) : updater);
      const conversation = {
        id: conversationId,
        title: activeConversation?.title && activeConversation.title !== 'Cuộc trò chuyện mới'
          ? activeConversation.title
          : aiConversationTitle(nextMessages),
        createdAt: activeConversation?.createdAt || timestamp,
        updatedAt: timestamp,
        messages: nextMessages,
      };
      const nextConversations = [conversation, ...conversations.filter((item) => item.id !== conversationId)]
        .slice(0, MAX_AI_CONVERSATIONS);
      return {
        ...current,
        aiMessages: nextMessages,
        aiConversations: nextConversations,
        activeAiConversationId: conversationId,
      };
    });
  }, []);
  const startAiConversation = useCallback(() => {
    const id = makeId('chat');
    const timestamp = new Date().toISOString();
    setSaved((current) => {
      const existing = sanitizeAiConversations(current.aiConversations).filter((item) => item.messages.length > 0);
      const conversation = { id, title: 'Cuộc trò chuyện mới', createdAt: timestamp, updatedAt: timestamp, messages: [] };
      return {
        ...current,
        aiMessages: [],
        aiConversations: [conversation, ...existing].slice(0, MAX_AI_CONVERSATIONS),
        activeAiConversationId: id,
      };
    });
  }, []);
  const selectAiConversation = useCallback((id) => {
    const timestamp = new Date().toISOString();
    setSaved((current) => {
      const conversation = sanitizeAiConversations(current.aiConversations).find((item) => item.id === id);
      if (!conversation) return current;
      return {
        ...current,
        aiMessages: conversation.messages,
        aiConversations: current.aiConversations.map((item) => item.id === id ? { ...item, updatedAt: timestamp } : item),
        activeAiConversationId: conversation.id,
      };
    });
  }, []);
  const [ragIndex, setRagIndex] = useState({ status: 'loading', lessons: [], chunks: [] });
  const [aiConnectionStatus, setAiConnectionStatus] = useState('offline');
  const [aiConnectionError, setAiConnectionError] = useState('');
  const [reminderOpen, setReminderOpen] = useState(false);
  const [pomoSeconds, setPomoSeconds] = useState(45 * 60);
  const [pomoMinutes, setPomoMinutes] = useState(45);
  const [pomoBreakMinutes, setPomoBreakMinutes] = useState(10);
  const [pomoPreset, setPomoPreset] = useState('');
  const [pomoPhase, setPomoPhase] = useState('study');
  const [pomoEndsAt, setPomoEndsAt] = useState(null);
  const [simPreset, setSimPreset] = useState(null);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [accountUser, setAccountUser] = useState(null);
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountStatus, setAccountStatus] = useState(supabaseConfigured ? 'loading' : 'unconfigured');
  const [syncStatus, setSyncStatus] = useState(supabaseConfigured ? 'checking' : 'local');
  const [cloudReadyUserId, setCloudReadyUserId] = useState(null);
  const [cloudWriteUserId, setCloudWriteUserId] = useState(null);
  const [migrationPrompt, setMigrationPrompt] = useState(null);
  const [accountError, setAccountError] = useState('');
  const aiOnlineReady = Boolean(vercelDeepseekEnabled || (supabaseClient && accountUser?.id && cloudReadyUserId === accountUser.id));
  const accountUserRef = useRef(null);
  const cloudSaveQueueRef = useRef(Promise.resolve());
  const savedVersionRef = useRef(0);

  const { grade, subject, activeChapterIndex, activeLessonIndex, darkMode, streak, flashcards, errorLog, masteryMap } = saved;
  const subjectKey = subject || 'toan';
  const gradeKey = grade || '11';
  const fallbackChapters = CURRICULUM[subjectKey]?.[gradeKey] || [];
  const chapters = useMemo(
    () => buildCurriculumFromRag(ragIndex.lessons, subjectKey, gradeKey, fallbackChapters),
    [ragIndex.lessons, subjectKey, gradeKey, fallbackChapters],
  );
  const activeChapter = chapters[activeChapterIndex] || chapters[0];
  const currentLesson = activeChapter.lessons[activeLessonIndex] || activeChapter.lessons[0];
  const lessonContent = LESSON_CONTENT[subjectKey] || LESSON_CONTENT.toan;
  const dueCount = flashcards.filter((card) => card.status !== 'remembered').length;
  const errorCount = errorLog.filter((item) => !item.resolved).length;
  const latestError = errorLog.find((item) => !item.resolved) || null;
  const lessonKey = `${subjectKey}-${gradeKey}-${activeChapterIndex}-${activeLessonIndex}`;
  const currentMastery = masteryMap[lessonKey] || 0;
  const ragLesson = useMemo(() => resolveRagLesson(ragIndex.lessons, {
    subject: subjectKey,
    grade: gradeKey,
    chapter: activeChapter,
    lesson: { title: currentLesson, index: activeLessonIndex },
    appLessonKey: lessonKey,
  }), [ragIndex.lessons, subjectKey, gradeKey, activeChapter, currentLesson, activeLessonIndex, lessonKey]);
  const lessonVerifiedSources = useMemo(
    () => verifiedSourcesForLesson(ragLesson, ragIndex.chunks),
    [ragLesson, ragIndex.chunks],
  );
  const flashcardMaterials = useMemo(() => ragIndex.lessons
    .filter((item) => item?.status === 'ready')
    .map((item) => {
      const sources = verifiedSourcesForLesson(item, ragIndex.chunks);
      if (!sources.length) return null;
      const shortSubject = SUBJECT_META[item.subject]?.short || item.subject;
      const sourceName = shortSubject + ' ' + item.grade + ' · ' + (item.chapterTitle || 'Học liệu') + ' · ' + (item.lessonTitle || 'Bài học');
      const citations = [...new Set(sources.map((source) => citationForSource(source)))];
      return {
        id: item.id,
        title: item.lessonTitle || item.chapterTitle || sourceName,
        sourceName,
        sourceCitation: citations.join(' · '),
        subject: item.subject,
        grade: String(item.grade || ''),
        text: [
          item.coreIdea || '',
          ...(item.steps || []).map((step) => (step.title ? step.title + ': ' : '') + (step.text || '')),
          ...[...new Set(sources.map((source) => String(source.text || '').trim()).filter(Boolean))],
        ].filter(Boolean).join('\n\n'),
      };
    })
    .filter(Boolean), [ragIndex.lessons, ragIndex.chunks]);
  const currentFlashcardMaterial = useMemo(() => {
    const sourceName = (SUBJECT_META[subjectKey]?.short || subjectKey) + ' ' + gradeKey + ' · ' + (activeChapter?.title || 'Bài học') + ' · ' + currentLesson;
    const citations = [...new Set(lessonVerifiedSources.map((source) => citationForSource(source)))];
    return {
      id: 'current-' + lessonKey,
      title: currentLesson,
      sourceName,
      sourceCitation: citations.join(' · '),
      subject: subjectKey,
      grade: String(gradeKey),
      text: [
        ragLesson?.coreIdea || lessonContent.core || '',
        ...(ragLesson?.steps || []).map((step) => (step.title ? step.title + ': ' : '') + (step.text || '')),
        ...[...new Set(lessonVerifiedSources.map((source) => String(source.text || '').trim()).filter(Boolean))],
      ].filter(Boolean).join('\n\n'),
    };
  }, [lessonVerifiedSources, subjectKey, gradeKey, activeChapter, currentLesson, lessonKey, ragLesson, lessonContent.core]);

  useEffect(() => {
    let active = true;
    loadRagIndex().then((index) => {
      if (active) setRagIndex(index);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!aiOnlineReady) {
      setAiConnectionStatus('offline');
      setAiConnectionError('');
      return undefined;
    }
    let active = true;
    setAiConnectionStatus('connecting');
    checkDeepseekConnection(supabaseClient).then(() => {
      if (active) setAiConnectionStatus('ready');
    }).catch((error) => {
      if (!active) return;
      setAiConnectionStatus('error');
      setAiConnectionError(error instanceof Error ? error.message : 'Không kết nối được DeepSeek.');
    });
    return () => { active = false; };
  }, [aiOnlineReady, supabaseClient]);

  useEffect(() => {
    if (!supabaseConfigured) {
      setAccountStatus('unconfigured');
      setSyncStatus('local');
      return undefined;
    }
    let active = true;
    let subscription = null;
    import('./lib/supabase.js').then(({ supabase: client }) => {
      if (!active || !client) return;
      setSupabaseClient(client);
      const { data: { subscription: authSubscription } } = client.auth.onAuthStateChange((_event, session) => {
        const nextUser = session?.user || null;
        const previousId = accountUserRef.current?.id || null;
        const nextId = nextUser?.id || null;
        if (previousId !== nextId) {
          setCloudReadyUserId(null);
          setCloudWriteUserId(null);
          setMigrationPrompt(null);
          setAccountError('');
          setSyncStatus(nextUser ? 'loading' : 'local');
          setSaved(nextUser ? createEmptyStudentState() : readSavedState(STORAGE_KEY));
        }
        accountUserRef.current = nextUser;
        setAccountUser(nextUser);
        setAccountStatus('ready');
      });
      subscription = authSubscription;
    }).catch((error) => {
      if (active) {
        setAccountStatus('error');
        setSyncStatus('error');
        setAccountError(`Không khởi tạo được đăng nhập Google: ${error.message || 'lỗi kết nối'}`);
      }
    });
    return () => { active = false; subscription?.unsubscribe(); };
  }, []);

  useEffect(() => {
    const userId = accountUser?.id;
    if (!supabaseClient || !userId) return undefined;
    let active = true;
    const storageKey = `${STORAGE_KEY}::user::${userId}`;
    let cached = null;
    let hasPendingLocalChanges = false;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) cached = normalizeSavedState(JSON.parse(raw));
      hasPendingLocalChanges = localStorage.getItem(`${storageKey}::pending`) === 'true';
    } catch { /* Ignore a damaged per-user browser cache and fetch the cloud copy. */ }

    setCloudReadyUserId(null);
    setCloudWriteUserId(null);
    setSyncStatus('loading');
    import('./lib/supabase.js').then(({ loadStudentProgress }) => loadStudentProgress(userId)).then((progress) => {
      if (!active) return;
      if (progress && typeof progress === 'object' && !Array.isArray(progress)) {
        const cloudState = normalizeSavedState(progress);
        if (cached && hasPendingLocalChanges) {
          setSaved(cached);
          setMigrationPrompt({ type: 'conflict', userId, email: accountUser.email || '', localState: cached, cloudState });
          setSyncStatus('choose');
          return;
        }
        setSaved(applyAccountDefaults(cloudState));
        setCloudReadyUserId(userId);
        setCloudWriteUserId(userId);
        setSyncStatus('synced');
        return;
      }
      if (cached) {
        setSaved(applyAccountDefaults(cached));
        setCloudReadyUserId(userId);
        setCloudWriteUserId(userId);
        setSyncStatus('saving');
        return;
      }
      setSaved(createEmptyStudentState());
      setMigrationPrompt({ userId, email: accountUser.email || '', localState: readSavedState(STORAGE_KEY) });
      setSyncStatus('choose');
    }).catch((error) => {
      if (!active) return;
      setAccountError(`Không tải được dữ liệu tài khoản: ${error.message || 'lỗi kết nối'}`);
      if (cached) {
        setSaved(applyAccountDefaults(cached));
        setCloudReadyUserId(userId);
        setCloudWriteUserId(null);
        setSyncStatus('offline');
      } else {
        setSyncStatus('error');
      }
    });
    return () => { active = false; };
  }, [accountUser?.id, accountUser?.email, supabaseClient]);

  useEffect(() => {
    const userId = accountUser?.id;
    if (userId && cloudReadyUserId !== userId) return;
    const storageKey = userId ? `${STORAGE_KEY}::user::${userId}` : STORAGE_KEY;
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      if (userId) localStorage.setItem(`${storageKey}::pending`, 'true');
      savedVersionRef.current += 1;
    } catch { /* Ignore storage quota errors. */ }
  }, [saved, accountUser?.id, cloudReadyUserId]);

  useEffect(() => {
    const userId = accountUser?.id;
    if (!supabaseClient || !userId || cloudReadyUserId !== userId || cloudWriteUserId !== userId) return undefined;
    const snapshot = saved;
    const saveVersion = savedVersionRef.current;
    const timer = window.setTimeout(() => {
      setSyncStatus('saving');
      const saveTask = cloudSaveQueueRef.current
        .catch(() => undefined)
        .then(() => import('./lib/supabase.js'))
        .then(({ saveStudentProgress }) => saveStudentProgress(userId, snapshot));
      cloudSaveQueueRef.current = saveTask;
      saveTask.then(() => {
        if (accountUserRef.current?.id === userId) {
          if (savedVersionRef.current === saveVersion) {
            try { localStorage.removeItem(`${STORAGE_KEY}::user::${userId}::pending`); } catch { /* Ignore storage access errors. */ }
            setSyncStatus('synced');
          } else {
            setSyncStatus('saving');
          }
          setAccountError('');
        }
      }).catch((error) => {
        if (accountUserRef.current?.id === userId) {
          setCloudWriteUserId(null);
          setSyncStatus('error');
          setAccountError(`Không đồng bộ được dữ liệu: ${error.message || 'lỗi kết nối'}`);
        }
      });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [saved, accountUser?.id, cloudReadyUserId, cloudWriteUserId, supabaseClient]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!pomoRunning || !pomoEndsAt) return undefined;
    const updateRemaining = () => setPomoSeconds(Math.max(0, Math.ceil((pomoEndsAt - Date.now()) / 1000)));
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [pomoRunning, pomoEndsAt]);

  useEffect(() => {
    if (!pomoRunning || pomoSeconds !== 0) return;
    setPomoRunning(false);
    setPomoEndsAt(null);
    setReminderOpen(true);
    playPomodoroBell();
    if (pomoPhase === 'study') {
      setSaved((current) => ({ ...current, ...applyStudyActivity(current) }));
      setPomoPhase('break');
      setPomoSeconds(pomoBreakMinutes * 60);
    } else {
      setPomoPhase('study');
      setPomoSeconds(pomoMinutes * 60);
    }
  }, [pomoRunning, pomoSeconds, pomoPhase, pomoMinutes, pomoBreakMinutes]);

  const patchSaved = useCallback((patch) => {
    setSaved((current) => ({ ...current, ...patch }));
  }, []);

  const recordStudyActivity = useCallback(() => {
    setSaved((current) => ({ ...current, ...applyStudyActivity(current) }));
  }, []);
  const markLessonCompleted = useCallback(() => {
    setSaved((current) => {
      const completedLessons = Array.isArray(current.completedLessons) ? current.completedLessons : [];
      if (completedLessons.includes(lessonKey)) return current;
      return {
        ...current,
        ...applyStudyActivity(current),
        completedLessons: [...completedLessons, lessonKey].slice(-500),
      };
    });
  }, [lessonKey]);

  const chooseGrade = useCallback((nextGrade) => {
    const normalizedGrade = String(nextGrade);
    if (!['10', '11', '12'].includes(normalizedGrade)) return;
    patchSaved({ grade: normalizedGrade, activeChapterIndex: 0, activeLessonIndex: 0, activeCourseKey: `${subjectKey}:${normalizedGrade}` });
  }, [patchSaved, subjectKey]);

  const chooseSubject = useCallback((nextSubject) => {
    if (!SUBJECT_META[nextSubject] || nextSubject === 'van') return;
    patchSaved({ subject: nextSubject, activeChapterIndex: 0, activeLessonIndex: 0, activeCourseKey: `${nextSubject}:${gradeKey}` });
  }, [patchSaved, gradeKey]);

  const setDefaultGrade = useCallback((nextGrade) => {
    if (!['10', '11', '12'].includes(String(nextGrade))) return;
    patchSaved({ grade: String(nextGrade), defaultGrade: String(nextGrade), activeChapterIndex: 0, activeLessonIndex: 0, activeCourseKey: `${subjectKey}:${String(nextGrade)}` });
  }, [patchSaved, subjectKey]);

  const setDefaultSubject = useCallback((nextSubject) => {
    if (!SUBJECT_META[nextSubject] || nextSubject === 'van') return;
    patchSaved({ subject: nextSubject, defaultSubject: nextSubject, activeChapterIndex: 0, activeLessonIndex: 0, activeCourseKey: `${nextSubject}:${gradeKey}` });
  }, [patchSaved, gradeKey]);

  const setDefaultTheme = useCallback((nextTheme) => {
    if (!['light', 'dark'].includes(nextTheme)) return;
    patchSaved({ defaultTheme: nextTheme, darkMode: nextTheme === 'dark' });
  }, [patchSaved]);

  const chooseChapter = useCallback((index) => {
    patchSaved({ activeChapterIndex: index, activeLessonIndex: 0 });
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [patchSaved]);

  const chooseLesson = useCallback((chapterIndex, lessonIndex) => {
    patchSaved({ activeChapterIndex: chapterIndex, activeLessonIndex: lessonIndex });
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [patchSaved]);

  const bumpMastery = useCallback((delta, key = lessonKey) => {
    setSaved((current) => ({
      ...current,
      masteryMap: {
        ...current.masteryMap,
        [key]: Math.max(0, Math.min(100, (current.masteryMap[key] || 0) + delta)),
      },
    }));
  }, [lessonKey]);

  const recordMistake = useCallback((error) => {
    setSaved((current) => {
      const duplicate = current.errorLog.some((item) => item.title === error.title && !item.resolved);
      if (duplicate) return current;
      return {
        ...current,
        errorLog: [{
          id: `err-${Date.now()}`,
          title: error.title,
          lessonTag: error.lessonTag || `${SUBJECT_META[subjectKey].short} ${gradeKey} · Luyện tập`,
          subject: error.subject || subjectKey,
          grade: error.grade || gradeKey,
          chapterIdx: error.chapterIdx ?? activeChapterIndex,
          lessonIdx: error.lessonIdx ?? activeLessonIndex,
          category: error.category || 'Cần chú ý',
          wrongStep: error.wrongStep || '',
          gap: error.gap || '',
          retryTab: error.retryTab || 'quiz',
          resolved: false,
        }, ...current.errorLog],
      };
    });
  }, [subjectKey, gradeKey, activeChapterIndex, activeLessonIndex]);

  const addFlashcard = useCallback((card) => {
    const createdAt = new Date().toISOString();
    setSaved((current) => ({ ...current, flashcards: [{
      ...card,
      id: makeId('fc'),
      deckId: makeId('deck'),
      deckName: card.deckName || card.tag || 'Bộ thẻ cá nhân',
      sourceType: card.sourceType || 'manual',
      sourceName: card.sourceName || 'Thẻ do em tự tạo',
      createdBy: card.createdBy || 'manual',
      createdAt,
      subject: card.subject || subjectKey,
      grade: card.grade || gradeKey,
      status: 'new',
      reviewCount: 0,
      dueAt: '',
    }, ...current.flashcards] }));
  }, [subjectKey, gradeKey]);
  const toggleErrorResolved = useCallback((id) => {
    setSaved((current) => ({
      ...current,
      errorLog: current.errorLog.map((item) => item.id === id ? { ...item, resolved: !item.resolved } : item),
    }));
  }, []);

  const handleAiSend = useCallback(async (prompt, mode = 'answer', options = {}) => {
    const normalizedPrompt = String(prompt || '').toLocaleLowerCase('vi');
    const angleMatch = normalizedPrompt.match(/(\d{1,3})\s*(?:°|độ)/i);
    if (mode === 'sim-demo') {
      let preset = { subject: subjectKey };
      let explanation = '';
      if (subjectKey === 'ly') {
        preset = { subject: 'ly', s1: 90, s2: 8, s3: 3 };
        explanation = 'Mô phỏng Vật lí đã chuyển vật qua vị trí cân bằng, với biên độ 8 cm. Hãy quan sát vận tốc và sự chuyển hóa năng lượng.';
      } else if (subjectKey === 'hoa') {
        preset = { subject: 'hoa', s1: 85, s2: 1.4, s3: 1.2 };
        explanation = 'Mô phỏng Hóa học đã tăng nhiệt độ lên 85°C để quan sát xu hướng cân bằng chuyển dịch.';
      } else if (subjectKey === 'van') {
        preset = { subject: 'van', s1: 75, s2: 3, s3: 85 };
        explanation = 'Mô phỏng Ngữ văn đã đưa mạch truyện tới chặng cao trào và chuyển điểm nhìn vào nội tâm.';
      } else {
        const target = angleMatch ? Math.min(360, Number(angleMatch[1])) : (normalizedPrompt.includes('1/2') || normalizedPrompt.includes('đối xứng') ? 30 : 150);
        const symmetry = normalizedPrompt.includes('1/2') || normalizedPrompt.includes('đối xứng') || mode === 'sim-demo';
        preset = { subject: 'toan', s1: target, showSin: true, showCos: true, showSymmetry: symmetry };
        explanation = symmetry
          ? 'Mô phỏng Toán học đã đặt góc α = ' + target + '° và bật đường đối xứng. Hai điểm đối xứng có cùng tung độ trên đường tròn lượng giác.'
          : 'Mô phỏng Toán học đã đặt góc α = ' + target + '°. Hãy quan sát hoành độ cos(α) và tung độ sin(α).';
      }
      setSimPreset({ ...preset, id: Date.now() });
      setView('lesson');
      return explanation + ' Mở mục Bài học & Mô phỏng để tiếp tục điều chỉnh các tham số.';
    }

    const requestedLessons = findRagLessonsForQuery(ragIndex.lessons, prompt, { subject: subjectKey, grade: gradeKey });
    const asksCurrentLesson = options.ragScope === 'current'
      || /bài này|bài hiện tại|bài đang học|chương này|chương hiện tại/.test(normalizedPrompt)
      || (currentLesson && normalizedPrompt.includes(currentLesson.toLocaleLowerCase('vi').replace(/^bài\s*\d+\s*[:.\-]?\s*/i, '').trim().toLocaleLowerCase('vi')));
    const asksForSummary = /tóm tắt|tom tat|tổng hợp|tong hop|khái quát|khai quat/.test(normalizedPrompt);
    const effectiveMode = mode === 'lesson-summary' || (asksForSummary && requestedLessons.length > 0)
      ? 'lesson-summary'
      : mode;
    const useCurrentLesson = !requestedLessons.length && (effectiveMode === 'lesson-summary' || asksCurrentLesson);
    const selectedLessons = options.ragScope === 'none'
      ? []
      : requestedLessons.length
        ? requestedLessons.slice(0, 8)
        : useCurrentLesson && ragLesson
          ? [ragLesson]
          : [];
    const selectedLesson = selectedLessons[0] || null;
    const selectedSources = selectedLessons.flatMap((lesson) => {
      const matched = retrieveVerifiedSources(lesson, ragIndex.chunks, prompt, 2);
      return matched.length ? matched : verifiedSourcesForLesson(lesson, ragIndex.chunks).slice(0, 2);
    }).slice(0, 4);
    const globalMatches = selectedLessons.length || options.ragScope === 'none'
      ? []
      : retrieveGlobalVerifiedSources(ragIndex.lessons, ragIndex.chunks, prompt, 4);
    const retrievedSources = selectedSources.length
      ? selectedSources
      : globalMatches.map((item) => item.source);
    const hasRagLookup = Boolean(selectedLessons.length || globalMatches.length || effectiveMode === 'lesson-summary');
    const ragLookupType = requestedLessons.length
      ? 'course-query'
      : useCurrentLesson
        ? 'current-lesson'
        : globalMatches.length
          ? 'search'
          : 'none';
    const summaryPrompt = effectiveMode === 'lesson-summary'
      ? (asksCurrentLesson || mode === 'lesson-summary'
        ? `Tóm tắt kiến thức của ${SUBJECT_META[subjectKey].name} lớp ${gradeKey}, ${activeChapter?.title || ''}, bài ${currentLesson}. Hãy dùng mục tiêu và nguồn RAG của bài đang mở; trình bày ý chính, công thức LaTeX và lỗi dễ nhầm.`
        : prompt)
      : prompt;
    const files = Array.isArray(options.files) ? options.files.slice(0, 5) : [];
    const history = Array.isArray(options.history) ? options.history.slice(-12) : [];
    const recentLearningRequests = [
      ...history.filter((message) => message?.role === 'user').map((message) => String(message.text || '').slice(0, 240)),
      String(prompt || '').slice(0, 160),
    ].slice(-6);
    const progressPrefix = subjectKey + '-' + gradeKey + '-';
    const progressByLesson = Object.entries(masteryMap)
      .filter(([key]) => key.startsWith(progressPrefix))
      .map(([key, value]) => {
        const [chapterIndex, lessonIndex] = key.slice(progressPrefix.length).split('-').map(Number);
        const mastery = Math.max(0, Math.min(100, Number(value) || 0));
        if (!Number.isInteger(chapterIndex) || !Number.isInteger(lessonIndex)) return null;
        return {
          lesson: chapters[chapterIndex]?.lessons?.[lessonIndex] || `Chương ${chapterIndex + 1}, bài ${lessonIndex + 1}`,
          mastery,
        };
      })
      .filter(Boolean);
    const supportTopics = progressByLesson.filter((item) => item.mastery > 0 && item.mastery < 60).sort((a, b) => a.mastery - b.mastery).slice(0, 3);
    const strongTopics = progressByLesson.filter((item) => item.mastery >= 75).sort((a, b) => b.mastery - a.mastery).slice(0, 3);
    if (aiOnlineReady) {
      try {
        setAiConnectionStatus('connecting');
        setAiConnectionError('');
        const result = await requestDeepseekChat(supabaseClient, {
          prompt: summaryPrompt,
          mode: effectiveMode,
          history: history.map((message) => ({
            role: message.role,
            text: String(message.text || '').slice(0, 1800),
            files: (message.attachments || [])
              .filter((file) => file && typeof file.deepseekFileId === 'string'
                && /^file-api-[a-zA-Z0-9-]+$/.test(file.deepseekFileId)
                && (!file.deepseekExpiresAt || Date.parse(file.deepseekExpiresAt) > Date.now()))
              .map((file) => file.deepseekFileId)
              .slice(0, 5),
          })),
          files,
          context: {
            student: {
              grade: gradeKey,
              subject: SUBJECT_META[subjectKey].name,
              currentLessonMastery: currentMastery,
              averageSubjectMastery: Math.round(Object.entries(masteryMap).filter(([key]) => key.startsWith(subjectKey + '-' + gradeKey + '-')).reduce((sum, [, value], _, rows) => sum + (Number(value) || 0) / Math.max(1, rows.length), 0)),
              supportTopics,
              strongTopics,
              recentLearningRequests,
              currentStudy: { chapter: activeChapter?.title || '', lesson: currentLesson },
              unresolvedErrors: errorLog.filter((item) => !item.resolved).slice(0, 3).map((item) => ({ title: String(item.title || '').slice(0, 120), gap: String(item.gap || '').slice(0, 160), lessonTag: item.lessonTag })),
            },
            lesson: selectedLesson
              ? {
                grade: String(selectedLesson.grade || gradeKey),
                subject: SUBJECT_META[selectedLesson.subject]?.name || selectedLesson.subject,
                chapter: selectedLesson.chapterTitle || '',
                title: `Bài ${selectedLesson.lessonNumber || ''}: ${selectedLesson.lessonTitle || ''}`.trim(),
                summary: String(selectedLesson.coreIdea || '').slice(0, 900),
                steps: (selectedLesson.steps || []).slice(0, 3).map((step) => ({ title: step.title, text: String(step.text || '').slice(0, 360) })),
              }
              : { grade: gradeKey, subject: SUBJECT_META[subjectKey].name, chapter: activeChapter?.title || '', title: currentLesson },
            ragLookup: hasRagLookup ? {
              type: ragLookupType,
              requested: ragLookupType !== 'search' || asksForSummary,
              found: Boolean(selectedLessons.length || globalMatches.length),
              lessons: selectedLessons.map((lesson) => ({ grade: String(lesson.grade || ''), subject: SUBJECT_META[lesson.subject]?.name || lesson.subject, chapter: lesson.chapterTitle || '', lesson: `Bài ${lesson.lessonNumber || ''}: ${lesson.lessonTitle || ''}`.trim() })),
              matches: globalMatches.slice(0, 3).map(({ lesson }) => ({ grade: String(lesson?.grade || ''), subject: SUBJECT_META[lesson?.subject]?.name || lesson?.subject, chapter: lesson?.chapterTitle || '', lesson: `Bài ${lesson?.lessonNumber || ''}: ${lesson?.lessonTitle || ''}`.trim() })),
            } : null,
            sources: retrievedSources.map((source) => ({
              citation: citationForSource(source),
              section: [source.chapterTitle, source.lessonTitle, source.sectionTitle].filter(Boolean).join(' · '),
              text: source.text,
            })),
          },
        });
        setAiConnectionStatus('ready');
        return typeof result === 'string' ? result : result?.text || '';
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Lỗi kết nối DeepSeek.';
        setAiConnectionStatus('error');
        setAiConnectionError(message);
        const fallback = retrievedSources.length
          ? offlineSourceReply(retrievedSources, selectedLesson)
          : getOfflineTutorReply(prompt, effectiveMode, subjectKey, gradeKey, latestError, currentLesson, ragLesson);
        return fallback + '\n\n_(DeepSeek chưa kết nối được; câu trả lời ngoại tuyến chỉ dùng nội dung đã lưu trên thiết bị.)_';
      }
    }

    let offlinePrompt = String(prompt || '');
    for (const file of files) {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (['txt', 'md', 'csv', 'json'].includes(extension)) {
        try { offlinePrompt += '\n\nNội dung tệp ' + file.name + ':\n' + (await file.text()).slice(0, 4000); } catch { /* Ignore unreadable files offline. */ }
      }
    }
    setAiConnectionStatus('offline');
    if (retrievedSources.length) return offlineSourceReply(retrievedSources, selectedLesson);
    return getOfflineTutorReply(offlinePrompt, effectiveMode, subjectKey, gradeKey, latestError, currentLesson, ragLesson);
  }, [aiOnlineReady, supabaseClient, subjectKey, gradeKey, currentLesson, activeChapter, chapters, currentMastery, masteryMap, errorLog, latestError, ragLesson, ragIndex.lessons, ragIndex.chunks]);
  const createFlashcardDeck = useCallback(async ({ deckName, sourceType, sourceName, sourceCitation = '', sourceText = '', sourceSubject = '', sourceGrade = '', files = [] }) => {
    const prompt = [
      'Hãy tạo chính xác 5 flashcard ngắn, có giá trị ôn tập cao, chỉ dựa trên nguồn được cung cấp. Chỉ dùng nội dung nguồn hoặc tệp đính kèm, bỏ qua ngữ cảnh bài học khác.',
      'Bắt buộc xuất đúng cấu trúc lặp: MẶT TRƯỚC: câu hỏi/khái niệm ngắn; MẶT SAU: câu trả lời chính xác và giải thích ngắn. Lặp đủ 5 cặp, không viết lời mở đầu.',
      'Tên bộ thẻ: ' + String(deckName || sourceName || 'Flashcard').slice(0, 120),
      'Nguồn: ' + String(sourceName || 'Nguồn học tập').slice(0, 300),
      sourceCitation ? 'Trích dẫn: ' + String(sourceCitation).slice(0, 1200) : '',
      sourceText ? 'NỘI DUNG NGUỒN:\n' + String(sourceText).slice(0, 10000) : '',
      files.length ? 'Đọc tệp đính kèm và chỉ tạo thẻ từ nội dung các tệp đó.' : '',
    ].filter(Boolean).join('\n\n');
    const answer = await handleAiSend(prompt, 'flashcard', { files, ragScope: 'none' });
    const generatedCards = parseGeneratedFlashcards(answer);
    if (!generatedCards.length) return { ok: false, message: 'DeepSeek chưa trả về thẻ theo đúng định dạng. Hãy kiểm tra kết nối rồi thử lại.' };
    const createdAt = new Date().toISOString();
    const deckId = makeId('deck');
    const subject = sourceSubject || subjectKey;
    const grade = String(sourceGrade || gradeKey);
    const tag = (SUBJECT_META[subject]?.short || subject) + ' ' + grade + ' · AI tạo';
    const nextCards = generatedCards.map((card) => ({
      ...card,
      id: makeId('fc'),
      deckId,
      deckName: String(deckName || sourceName || 'Bộ flashcard mới').slice(0, 120),
      sourceType: sourceType || 'lesson',
      sourceName: String(sourceName || 'Nguồn học tập').slice(0, 300),
      sourceCitation: String(sourceCitation || '').slice(0, 1200),
      createdBy: 'ai',
      createdAt,
      subject,
      grade,
      tag,
      status: 'new',
      reviewCount: 0,
      dueAt: '',
    }));
    setSaved((current) => ({ ...current, flashcards: [...nextCards, ...(Array.isArray(current.flashcards) ? current.flashcards : [])] }));
    return { ok: true, count: nextCards.length };
  }, [handleAiSend, subjectKey, gradeKey]);
  const openAiWithPrompt = useCallback((prompt, mode = 'step') => {
    setAiOpen(true);
    if (prompt) {
      setAiMessages((messages) => [...messages, { role: 'user', text: prompt }]);
      handleAiSend(prompt, mode).then((reply) => setAiMessages((messages) => [...messages, { role: 'assistant', text: reply }]));
    }
  }, [handleAiSend]);

  const openExercises = useCallback((tab = 'quiz') => setExercise({ open: true, tab }), []);
  const closeExercises = useCallback(() => setExercise((current) => ({ ...current, open: false })), []);
  const generatePracticeQuestion = useCallback(async () => {
    if (!aiOnlineReady) throw new Error('Cần kết nối DeepSeek để tạo câu hỏi riêng cho bài này.');
    if (!ragLesson) throw new Error('Chưa tìm thấy học liệu RAG khớp chính xác với bài đang mở. Hãy kiểm tra lớp, môn và bài học.');
    const rankedSources = retrieveVerifiedSources(ragLesson, ragIndex.chunks, `${currentLesson} ${ragLesson.coreIdea || ''}`, 4);
    const sources = rankedSources.length ? rankedSources : verifiedSourcesForLesson(ragLesson, ragIndex.chunks).slice(0, 4);
    if (!ragLesson.coreIdea && !ragLesson.steps?.length && !sources.length) {
      throw new Error('Kho học liệu chưa có đủ nội dung đã xác minh cho bài này để tạo câu hỏi chính xác.');
    }
    const prompt = [
      'Tạo đúng 1 câu trắc nghiệm THPT bằng tiếng Việt, bám sát CHÍNH XÁC lớp, môn và bài học trong ngữ cảnh lesson. Không được dùng kiến thức hoặc ví dụ từ lớp/môn/bài khác.',
      'Chỉ dựa vào coreIdea, steps và nguồn SGK được đính kèm. Nếu nguồn không đủ căn cứ, trả về JSON với "error":"Chưa đủ dữ liệu để tạo câu hỏi chính xác".',
      'Trả về JSON thuần, không markdown, theo cấu trúc: {"quiz":{"question":"...","options":["A. ...","B. ...","C. ...","D. ..."],"correctIndex":0,"optionTruth":[true,false,false,false],"explanation":"...","wrongHint":"...","errorTitle":"...","errorCategory":"...","errorGap":"..."},"debug":{"problemTag":"Đề bài...","steps":[{"text":"Bước 1...","wrong":false},{"text":"Bước 2...","wrong":true},{"text":"Bước 3...","wrong":false}],"successText":"...","wrongHint":"...","errorTitle":"...","errorGap":"..."}}. optionTruth phải đánh giá riêng từng đáp án và có đúng một true ở vị trí correctIndex; ba đáp án còn lại phải sai rõ ràng. Chỉ có đúng một bước sai trong debug.steps.',
      `Ngữ cảnh hiện tại: ${SUBJECT_META[subjectKey].name} lớp ${gradeKey}, chương ${activeChapter?.title || ''}, bài ${currentLesson}.`,
      'Trước khi trả JSON, tự giải và kiểm tra cả bốn lựa chọn. Tránh dạng câu có thể có nhiều đáp án đúng như hỏi hàm số đồng biến trên khoảng nào khi nó đồng biến trên hai khoảng rời nhau; hãy đổi thành câu hỏi có một đáp án duy nhất, dễ chứng minh. Nếu không thể bảo đảm, trả về JSON với trường error thay vì đoán.',
      'Không nhắc hoặc tạo nội dung về sin, cos, góc lượng giác nếu bài hiện tại không thuộc chủ đề đó. Lời giải phải chứng minh đáp án duy nhất từ nội dung nguồn.',
    ].join('\n\n');
    const context = {
      lesson: {
        grade: gradeKey,
        subject: SUBJECT_META[subjectKey].name,
        chapter: activeChapter?.title || '',
        title: currentLesson,
        coreIdea: ragLesson?.coreIdea || '',
        steps: ragLesson?.steps || [],
        interactive: ragLesson?.interactive || {},
      },
      sources: sources.map((source) => ({ citation: citationForSource(source), section: source.sectionTitle || '', text: source.text })),
    };
    const requestQuestion = async (requestPrompt) => requestDeepseekChat(supabaseClient, {
      prompt: requestPrompt,
      mode: 'practice-generate',
      context,
    });
    const parseQuestion = (result) => {
      const answer = String(result?.text || '').trim();
      const jsonText = answer.match(/\{[\s\S]*\}/)?.[0];
      try { return JSON.parse(jsonText || ''); } catch { return null; }
    };
    const isValidQuestion = (question) => {
      const quiz = question?.quiz;
      const debug = question?.debug;
      return Boolean(quiz && typeof quiz.question === 'string' && quiz.question.trim()
        && Array.isArray(quiz.options) && quiz.options.length === 4
        && quiz.options.every((option) => typeof option === 'string' && option.trim())
        && Number.isInteger(quiz.correctIndex) && quiz.correctIndex >= 0 && quiz.correctIndex < 4
        && Array.isArray(quiz.optionTruth) && quiz.optionTruth.length === 4
        && quiz.optionTruth.every((isTrue) => typeof isTrue === 'boolean')
        && quiz.optionTruth.filter(Boolean).length === 1 && quiz.optionTruth[quiz.correctIndex] === true
        && debug && typeof debug.problemTag === 'string' && Array.isArray(debug.steps) && debug.steps.length === 3
        && debug.steps.every((step) => typeof step?.text === 'string' && step.text.trim() && typeof step.wrong === 'boolean')
        && debug.steps.filter((step) => step.wrong).length === 1);
    };
    let question = parseQuestion(await requestQuestion(prompt));
    if (!isValidQuestion(question)) {
      const retryPrompt = `${prompt}\n\nLần trả lời trước thiếu cấu trúc hoặc chưa tự xác nhận đủ 4 đáp án. Hãy làm lại từ đầu, bắt buộc trả đúng JSON schema, có optionTruth gồm bốn boolean và chỉ một true trùng correctIndex. Không được bỏ trường nào.`;
      question = parseQuestion(await requestQuestion(retryPrompt));
    }
    if (!isValidQuestion(question)) {
      if (question?.error) throw new Error(String(question.error));
      throw new Error('AI chưa tạo được câu hỏi có đáp án duy nhất sau khi thử lại. Hãy bấm tạo lại sau.');
    }
    return question;
  }, [aiOnlineReady, supabaseClient, ragLesson, ragIndex.chunks, currentLesson, subjectKey, gradeKey, activeChapter]);
  const toggleTheme = useCallback(() => patchSaved({ darkMode: !darkMode }), [darkMode, patchSaved]);
  const togglePomodoro = useCallback(() => {
    if (pomoRunning) {
      const remainingSeconds = pomoEndsAt ? Math.max(0, Math.ceil((pomoEndsAt - Date.now()) / 1000)) : pomoSeconds;
      setPomoSeconds(remainingSeconds);
      if (remainingSeconds === 0) return;
      setPomoEndsAt(null);
      setPomoRunning(false);
      return;
    }
    setPomoEndsAt(Date.now() + pomoSeconds * 1000);
    setPomoRunning(true);
  }, [pomoRunning, pomoEndsAt, pomoSeconds]);
  const setPomodoroPreset = useCallback((studyMinutes, breakMinutes) => {
    setPomoRunning(false);
    setPomoEndsAt(null);
    setPomoPreset(`${studyMinutes}/${breakMinutes}`);
    setPomoPhase('study');
    setPomoMinutes(studyMinutes);
    setPomoBreakMinutes(breakMinutes);
    setPomoSeconds(studyMinutes * 60);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabaseClient) {
      if (!accountError) {
        setAccountError('Chưa kết nối dịch vụ đăng nhập. Hãy cấu hình Supabase và bật Google OAuth theo hướng dẫn trong docs/account-sync-setup.md.');
      }
      return;
    }
    if (accountBusy) return;
    setAccountBusy(true);
    setAccountError('');
    try {
      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${window.location.pathname}`,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (error) setAccountError(`Không thể mở đăng nhập Google: ${error.message}`);
    } catch (error) {
      setAccountError(`Không thể kết nối đăng nhập Google: ${error.message || 'hãy thử lại sau'}`);
    } finally {
      setAccountBusy(false);
    }
  }, [supabaseClient, accountBusy]);

  const signOutFromGoogle = useCallback(async () => {
    if (!supabaseClient) return;
    const { error } = await supabaseClient.auth.signOut();
    if (error) setAccountError(error.message);
  }, [supabaseClient]);

  const retryAccountSync = useCallback(async () => {
    const userId = accountUser?.id;
    if (!supabaseClient || !userId) return;
    setAccountError('');
    setMigrationPrompt(null);
    setCloudReadyUserId(null);
    setCloudWriteUserId(null);
    setSyncStatus('loading');
    const storageKey = `${STORAGE_KEY}::user::${userId}`;
    let cached = null;
    let hasPendingLocalChanges = false;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) cached = normalizeSavedState(JSON.parse(raw));
      hasPendingLocalChanges = localStorage.getItem(`${storageKey}::pending`) === 'true';
      const { loadStudentProgress } = await import('./lib/supabase.js');
      const progress = await loadStudentProgress(userId);
      if (progress && typeof progress === 'object' && !Array.isArray(progress)) {
        const cloudState = normalizeSavedState(progress);
        if (cached && hasPendingLocalChanges) {
          setSaved(cached);
          setMigrationPrompt({ type: 'conflict', userId, email: accountUser.email || '', localState: cached, cloudState });
          setSyncStatus('choose');
          return;
        }
        setSaved(applyAccountDefaults(cloudState));
        setCloudReadyUserId(userId);
        setCloudWriteUserId(userId);
        setSyncStatus('synced');
        return;
      }
      const localState = cached || readSavedState(STORAGE_KEY);
      setSaved(createEmptyStudentState());
      setMigrationPrompt({ userId, email: accountUser.email || '', localState });
      setSyncStatus('choose');
    } catch (error) {
      setAccountError(`Chưa đồng bộ được. Dữ liệu trên thiết bị vẫn được giữ nguyên. ${error.message || 'Kiểm tra kết nối rồi thử lại.'}`);
      setSyncStatus(cached ? 'offline' : 'error');
    }
  }, [accountUser, supabaseClient]);

  const resolveMigration = useCallback((importLocalData) => {
    if (!migrationPrompt || migrationPrompt.userId !== accountUser?.id) return;
    const chosenState = importLocalData
      ? migrationPrompt.localState
      : migrationPrompt.cloudState || createEmptyStudentState();
    setSaved(applyAccountDefaults(chosenState));
    setCloudReadyUserId(migrationPrompt.userId);
    setCloudWriteUserId(migrationPrompt.userId);
    setMigrationPrompt(null);
    setSyncStatus('saving');
  }, [migrationPrompt, accountUser?.id]);
const completeGradeOnboarding = useCallback(({ grade: pickedGrade, subject: pickedSubject }) => {
    const nextGrade = ['10', '11', '12'].includes(String(pickedGrade)) ? String(pickedGrade) : '10';
    const nextSubject = SUBJECT_META[pickedSubject] && pickedSubject !== 'van' ? pickedSubject : 'toan';
    setSaved((current) => ({
      ...current,
      grade: nextGrade,
      defaultGrade: nextGrade,
      subject: nextSubject,
      defaultSubject: nextSubject,
      activeChapterIndex: 0,
      activeLessonIndex: 0,
      activeCourseKey: `${nextSubject}:${nextGrade}`,
      onboardingDone: true,
    }));
  }, []);
  const changeView = useCallback((nextView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const backToLessonOrHome = useCallback(() => changeView(grade && subject ? 'lesson' : 'home'), [changeView, grade, subject]);

  const onAiQuickAction = useCallback(async (action, prompt, history = []) => {
    if (action === 'lesson-summary') {
      return handleAiSend(prompt || 'Tóm tắt bài này', 'lesson-summary', { history, ragScope: 'current' });
    }
    if (action === 'flashcard') {
      const result = await createFlashcardDeck({
        deckName: currentLesson,
        sourceType: 'lesson',
        sourceName: currentFlashcardMaterial.sourceName,
        sourceCitation: currentFlashcardMaterial.sourceCitation,
        sourceText: currentFlashcardMaterial.text,
        sourceSubject: subjectKey,
        sourceGrade: gradeKey,
      });
      return result.ok ? 'Đã tạo và lưu ' + result.count + ' flashcard vào thư viện.' : result.message;
    }
    if (action === 'simulation') {
      const reply = await handleAiSend(prompt || 'Minh họa trên mô phỏng', 'sim-demo', { history });
      setView('lesson');
      setAiOpen(false);
      return reply;
    }
    const userText = prompt || (action === 'quiz' ? 'Hãy tạo một câu hỏi luyện tập ngắn cho bài hiện tại.' : 'Hãy gợi mở để em tự tìm ra lời giải.');
    return handleAiSend(userText, action === 'quiz' ? 'quiz' : 'socratic', { history });
  }, [createFlashcardDeck, currentLesson, currentFlashcardMaterial, subjectKey, gradeKey, handleAiSend]);
  const headerProps = {
    grade, subject, streak, dueCount, errorCount, darkMode,
    defaultGrade: saved.defaultGrade, defaultSubject: saved.defaultSubject, defaultTheme: saved.defaultTheme,
    pomoSeconds, pomoPhase, pomoRunning, pomoMinutes, pomoBreakMinutes,
    accountUser, accountStatus, syncStatus, accountError, accountBusy,
    onGoogleSignIn: signInWithGoogle, onSignOut: signOutFromGoogle,
    onRetryAccountSync: retryAccountSync,
    onChooseGrade: chooseGrade, onChooseSubject: chooseSubject,
    onSetDefaultGrade: setDefaultGrade, onSetDefaultSubject: setDefaultSubject, onSetDefaultTheme: setDefaultTheme,
    onToggleTheme: toggleTheme, onTogglePomodoro: togglePomodoro,
    onOpenAi: () => setAiOpen(true), onHome: () => changeView('home'),
  };

  const sidebarProps = {
    view, grade, subject, dueCount, errorCount, pomoSeconds, pomoPhase, pomoRunning, pomoMinutes, pomoBreakMinutes, pomoPreset,
    onNavigate: changeView, onOpenExercises: () => openExercises('quiz'),
    onTogglePomodoro: togglePomodoro, onSetPomodoroPreset: setPomodoroPreset, onOpenReminder: () => setReminderOpen(true),
  };

  const homeProps = {
    grade, subject, chapters, activeHook: ENGAGING_HOOKS[activeHook], hookRevealed,
    masteryMap, onChooseGrade: chooseGrade, onChooseSubject: chooseSubject,
    onChangeHook: () => { setActiveHook((index) => (index + 1) % ENGAGING_HOOKS.length); setHookRevealed(false); },
    onRevealHook: () => setHookRevealed(true), onOpenChapter: chooseChapter,
    onResume: () => chooseChapter(0),
  };

  const lessonProps = {
    grade: gradeKey, subject: subjectKey, chapters, activeChapterIndex, activeLessonIndex,
    currentLesson, lessonContent, currentMastery, masteryMap, simPreset,
    isCompleted: saved.completedLessons.includes(lessonKey),
    ragStatus: ragIndex.status, ragSources: lessonVerifiedSources,
    ragLesson,
    onNeedHelp: (prompt) => openAiWithPrompt(prompt || `Em chưa hiểu rõ bài "${currentLesson}". Hãy giải thích lại thật dễ hiểu từ ví dụ thực tế.`, 'socratic'),
    onBackHome: () => changeView('home'), onChooseLesson: chooseLesson,
    onOpenExercises: () => openExercises('quiz'), onOpenAi: () => setAiOpen(true),
    onBumpMastery: (delta) => bumpMastery(delta),
    onUnderstood: () => bumpMastery(5),
    onMarkStudied: markLessonCompleted,
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <Header {...headerProps} />
      <main className="ed-shell flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10 flex flex-col md:flex-row gap-6 items-start">
        <Sidebar {...sidebarProps} />
        <div className="flex-1 min-w-0 w-full flex flex-col gap-6">
          <ViewErrorBoundary key={view} onRecover={() => changeView('home')}>
            {view === 'home' && <HomeView {...homeProps} />}
            {view === 'lesson' && <LessonView {...lessonProps} />}
            {view === 'library' && <RagLibraryView status={ragIndex.status} lessons={ragIndex.lessons} chunks={ragIndex.chunks} subject={subjectKey} grade={gradeKey} />}
            {view === 'flashcard' && (
              <FlashcardView
                cards={flashcards}
                learningMaterials={flashcardMaterials}
                currentMaterial={currentFlashcardMaterial}
                onUpdateCards={(next) => patchSaved({ flashcards: next })}
                onAddCard={addFlashcard}
                onGenerateDeck={createFlashcardDeck}
                onRecordStudyActivity={recordStudyActivity}
                onBack={backToLessonOrHome}
                onAskAi={openAiWithPrompt}
              />
            )}
            {view === 'error-log' && (
              <ErrorLogView
                errors={errorLog}
                onResolve={toggleErrorResolved}
                onRetry={(item) => { patchSaved({ subject: item.subject || 'toan', grade: item.grade || '11', activeChapterIndex: item.chapterIdx || 0, activeLessonIndex: item.lessonIdx || 0 }); openExercises(item.retryTab || 'quiz'); }}
                onAskAi={(item) => openAiWithPrompt(`Giải thích lỗi “${item.title}”: ${item.wrongStep}. Hướng dẫn em sửa từng bước.`, 'step')}
                onBack={backToLessonOrHome}
              />
            )}
          </ViewErrorBoundary>
        </div>
      </main>
      <Footer onNavigate={changeView} />
      <MobileNav view={view} dueCount={dueCount} errorCount={errorCount} onNavigate={changeView} onOpenAi={() => setAiOpen(true)} />
      <ReminderPopup
        open={reminderOpen}
        onClose={() => setReminderOpen(false)}
        dueCount={dueCount}
        errorCount={errorCount}
        streak={streak}
        onFlashcards={() => { changeView('flashcard'); setReminderOpen(false); }}
        onErrors={() => { changeView('error-log'); setReminderOpen(false); }}
      />
      <ProgressMigrationDialog
        email={migrationPrompt?.email || ''}
        type={migrationPrompt?.type || 'new'}
        onImport={() => resolveMigration(true)}
        onStartFresh={() => resolveMigration(false)}
        onCancel={signOutFromGoogle}
      />
      <GradeOnboardingDialog
        key={accountUser?.id || 'guest'}
        open={Boolean(accountUser && cloudReadyUserId === accountUser.id && !migrationPrompt && !saved.onboardingDone)}
        email={accountUser?.email || ''}
        initialGrade={saved.grade}
        initialSubject={saved.subject}
        onConfirm={completeGradeOnboarding}
      />
      {exercise.open && (
        <ExerciseModal
          key={`${subjectKey}-${gradeKey}-${activeChapterIndex}-${activeLessonIndex}`}
          subject={subjectKey}
          grade={gradeKey}
          lessonTitle={currentLesson}
          onGenerateQuestion={generatePracticeQuestion}
          tab={exercise.tab}
          onTabChange={(tab) => setExercise((current) => ({ ...current, tab }))}
          onClose={closeExercises}
          onCorrect={() => { bumpMastery(20); recordStudyActivity(); }}
          onMistake={recordMistake}
        />
      )}
      <AiPanel
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        messages={aiMessages}
        setMessages={setAiMessages}
        conversations={saved.aiConversations}
        activeConversationId={saved.activeAiConversationId}
        onNewConversation={startAiConversation}
        onSelectConversation={selectAiConversation}
        onSend={handleAiSend}
        onQuickAction={onAiQuickAction}
        aiConnectionStatus={aiConnectionStatus}
        aiConnectionError={aiConnectionError}
        accountConnected={aiOnlineReady}
        context={`${SUBJECT_META[subjectKey].name} · Lớp ${gradeKey} · ${currentLesson}`}
      />
      <button
        type="button"
        onClick={() => setAiOpen(true)}
        className="ed-ai-fab hidden md:flex fixed bottom-5 right-5 z-40 items-center justify-center hover:-translate-y-0.5 transition-all"
        aria-label="Mở Gia sư AI"
        title="Mở Gia sư AI"
      ><span className="material-symbols-outlined" aria-hidden="true">auto_awesome</span></button>
    </div>
  );
}
