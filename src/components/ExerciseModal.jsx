import React, { useCallback, useEffect, useState } from 'react';
import { SUBJECT_META } from '../data/appData.js';
import { MathContent } from './MathContent.jsx';

const tabs = [
  { id: 'quiz', label: '1. Trắc nghiệm' },
  { id: 'debug', label: '2. Gỡ lỗi bài nháp' },
  { id: 'speed', label: '3. Thử thách 30s' },
];

export function ExerciseModal({ subject, grade, lessonTitle = '', onGenerateQuestion, tab, onTabChange, onClose, onCorrect, onMistake }) {
  const [generatedExercise, setGeneratedExercise] = useState(null);
  const [generationError, setGenerationError] = useState('');
  const [generating, setGenerating] = useState(true);
  const [questionRevision, setQuestionRevision] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [debugAnswer, setDebugAnswer] = useState(null);
  const [speedSeconds, setSpeedSeconds] = useState(30);
  const [speedAnswer, setSpeedAnswer] = useState(null);
  const [speedExpired, setSpeedExpired] = useState(false);
  const quiz = generatedExercise?.quiz;
  const debug = generatedExercise?.debug;
  const speedQuestion = quiz;
  const chosenQuizCorrect = quizAnswer !== null && quizAnswer === quiz?.correctIndex;
  const chosenDebugCorrect = debugAnswer !== null && Boolean(debug?.steps?.[debugAnswer]?.wrong);
  const speedCorrect = speedAnswer !== null && speedAnswer === speedQuestion?.correctIndex;

  const requestQuestion = useCallback(async () => {
    setGenerating(true);
    setGenerationError('');
    setGeneratedExercise(null);
    try {
      const result = await onGenerateQuestion?.();
      if (!result?.quiz || !result?.debug) throw new Error('Chưa nhận được câu hỏi theo đúng bài đang học.');
      setGeneratedExercise(result);
      setQuestionRevision((revision) => revision + 1);
      setQuizAnswer(null);
      setDebugAnswer(null);
      setSpeedAnswer(null);
      setSpeedSeconds(30);
      setSpeedExpired(false);
    } catch (error) {
      setGenerationError(error?.message || 'Không tạo được câu hỏi cho bài này.');
    } finally {
      setGenerating(false);
    }
  }, [onGenerateQuestion]);

  useEffect(() => {
    if (tab !== 'speed' || !generatedExercise || speedExpired || speedAnswer !== null || generating) return undefined;
    const timer = window.setInterval(() => setSpeedSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [tab, generatedExercise, generating, speedExpired, speedAnswer]);

  useEffect(() => {
    requestQuestion();
  }, [requestQuestion, lessonTitle, subject, grade]);

  useEffect(() => {
    if (tab !== 'speed' || !speedQuestion || speedSeconds !== 0 || speedAnswer !== null || speedExpired || generating) return;
    setSpeedExpired(true);
    onMistake({
      title: speedQuestion.errorTitle,
      lessonTag: `${SUBJECT_META[subject].name} ${grade} · Thử thách 30s`,
      subject,
      grade,
      category: speedQuestion.errorCategory || 'Vận dụng bài học',
      wrongStep: 'Hết thời gian, chưa gửi đáp án.',
      gap: speedQuestion.errorGap || 'Cần thêm thời gian vận dụng kiến thức của bài.',
      questionText: speedQuestion.question,
      retryKey: `speed:${subject}:${grade}:${questionRevision}`,
      retryTab: 'speed',
    });
  }, [tab, speedSeconds, speedAnswer, speedExpired, speedQuestion, questionRevision, subject, grade, onMistake, generating]);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const recordQuizMistake = (question, chosenIndex, retryTab) => onMistake({
    title: question.errorTitle || `Ôn lại: ${lessonTitle}`,
    lessonTag: `${SUBJECT_META[subject].name} ${grade} · Luyện tập`,
    subject, grade, category: question.errorCategory || 'Vận dụng bài học',
    wrongStep: question.options[chosenIndex], gap: question.errorGap || 'Cần xem lại kiến thức trọng tâm của bài.',
    questionText: question.question,
    retryKey: `${retryTab}:${subject}:${grade}:${questionRevision}`,
    retryTab,
  });

  const answerQuiz = (index) => {
    if (!quiz || quizAnswer !== null) return;
    setQuizAnswer(index);
    if (index === quiz.correctIndex) onCorrect({ retryTab: 'quiz' });
    else recordQuizMistake(quiz, index, 'quiz');
  };

  const answerDebug = (index) => {
    if (!debug || debugAnswer !== null) return;
    setDebugAnswer(index);
    if (debug.steps[index]?.wrong) onCorrect({ retryTab: 'debug', retryIndex: 0 });
    else onMistake({
      title: debug.errorTitle || `Ôn lại: ${lessonTitle}`,
      lessonTag: `${SUBJECT_META[subject].name} ${grade} · Gỡ lỗi`,
      subject, grade, category: 'Phân tích lời giải',
      wrongStep: debug.steps[index].text,
      gap: debug.errorGap || 'Cần kiểm tra lại từng bước suy luận trong bài.',
      questionText: debug.problemTag,
      retryKey: `debug:${subject}:${grade}`,
      retryTab: 'debug',
    });
  };

  const answerSpeed = (index) => {
    if (!speedQuestion || speedAnswer !== null || speedExpired) return;
    setSpeedAnswer(index);
    if (index === speedQuestion.correctIndex) onCorrect({ retryTab: 'speed' });
    else recordQuizMistake(speedQuestion, index, 'speed');
  };

  return <div className="exercise-modal-backdrop fixed inset-0 z-[70] bg-slate-950/55 flex items-center justify-center p-3 sm:p-6" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)onClose();}}>
    <section className="exercise-modal-panel w-[min(94vw,900px)] max-h-[88dvh] min-h-[min(70vh,560px)] rounded-xl bg-surface border border-outline shadow-2xl overflow-hidden flex flex-col" role="dialog" aria-modal="true" aria-labelledby="exercise-modal-title">
      <header className="px-5 py-4 border-b border-outline flex items-start justify-between gap-3"><div><h2 id="exercise-modal-title" className="font-headline text-headline-md text-on-surface">Luyện tập & Bài tập đổi số</h2><p className="font-body text-body-sm text-on-surface-muted mt-1">Lộ trình 3 bước làm chủ kiến thức theo đúng môn đang học.</p></div><button onClick={onClose} className="rounded-full p-2 hover:bg-surface-container text-on-surface-muted" aria-label="Đóng">×</button></header>
      <div className="exercise-modal-tabs flex flex-wrap gap-1 px-4 pt-3 border-b border-outline">{tabs.map((item)=><button key={item.id} aria-pressed={tab===item.id} onClick={()=>onTabChange(item.id)} className={`exercise-tab rounded-t-lg px-3 py-2 font-label text-label-sm ${tab===item.id?'bg-primary-container text-on-primary-container border-b-2 border-primary':'text-on-surface-muted hover:bg-surface-container'}`}>{item.label}</button>)}</div>
      <div className="exercise-modal-content flex-1 overflow-y-auto p-4 sm:p-6">
        {generating && <div className="rounded-2xl border border-outline bg-surface-container p-6 text-center" role="status"><p className="font-title text-title-md text-on-surface">Đang tạo câu hỏi theo bài học…</p><p className="mt-2 font-body text-body-sm text-on-surface-muted">{SUBJECT_META[subject]?.short || subject} lớp {grade} · {lessonTitle}</p></div>}
        {!generating && generationError && <div className="rounded-2xl border border-error/40 bg-error-container/40 p-6 text-center" role="alert"><p className="font-title text-title-md text-on-surface">Chưa tạo được câu hỏi đúng bài</p><p className="mt-2 font-body text-body-sm text-on-surface-muted">{generationError}</p><button type="button" onClick={requestQuestion} className="mt-4 rounded-full bg-primary px-4 py-2 font-label text-label-sm text-on-primary">Thử tạo lại</button></div>}
        {!generating && !generationError && generatedExercise && <div className="mb-4 rounded-xl border border-outline bg-surface-container px-4 py-3"><p className="font-label text-label-sm font-semibold text-on-surface">{SUBJECT_META[subject]?.name || subject} · Lớp {grade} · {lessonTitle}</p><p className="mt-1 font-body text-body-sm text-on-surface-muted">Câu hỏi được tạo từ nội dung của bài đang mở.</p></div>}
        {!generating && !generationError && tab==='quiz' && quiz && <div className="flex flex-col gap-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-primary-container text-on-primary-container px-3 py-1 font-label text-label-sm">Câu hỏi phản hồi tức thì · {SUBJECT_META[subject].short} {grade}</span><button onClick={requestQuestion} disabled={generating} className="rounded-full bg-surface border border-outline px-3 py-1 font-label text-label-sm">Đổi câu khác</button></div><MathContent className="font-title text-title-md text-on-surface">{quiz.question}</MathContent><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{quiz.options.map((option,index)=>{
          const selected=index===quizAnswer;const correct=index===quiz.correctIndex;
          const style=quizAnswer===null?'bg-surface border-outline hover:border-primary':correct?'bg-success-container border-success text-on-success-container':selected?'bg-error-container border-error text-on-error-container':'bg-surface-container border-outline opacity-60';
          return <button key={option} data-state={quizAnswer===null?'idle':correct?'correct':selected?'incorrect':'muted'} disabled={quizAnswer!==null} onClick={()=>answerQuiz(index)} className={`exercise-answer-option rounded-md border p-3.5 text-left font-body text-body-md transition-colors ${style}`}><MathContent>{option}</MathContent></button>;
        })}</div>{quizAnswer!==null&&<div className={`exercise-feedback ${chosenQuizCorrect?'is-correct':'is-incorrect'} rounded-md p-4 font-body text-body-sm`}><strong>{chosenQuizCorrect?'Chính xác!':'Chưa chính xác.'}</strong><MathContent className="mt-1">{chosenQuizCorrect?quiz.explanation:quiz.wrongHint+' Đã tự động lưu vào Sổ lỗi sai.'}</MathContent></div>}</div>}
        {!generating && !generationError && tab==='debug' && debug && <div className="flex flex-col gap-4"><span className="rounded-full bg-subject-container text-on-subject-container px-3 py-1 font-label text-label-sm self-start">{debug.problemTag}</span><h3 className="font-title text-title-md text-on-surface">Tìm bước giải bị sai trong bài nháp dưới đây:</h3><div className="flex flex-col gap-2.5">{debug.steps.map((step,index)=>{const selected=index===debugAnswer;const wrong=Boolean(step.wrong);const style=debugAnswer===null?'bg-surface border-outline hover:border-primary':selected?(wrong?'bg-error-container border-error text-on-error-container':'bg-success-container border-success text-on-success-container'):(wrong?'bg-success-container/50 border-success/50':'bg-surface-container border-outline opacity-60');const state=debugAnswer===null?'idle':selected?(wrong?'correct':'incorrect'):wrong?'correct':'muted';return <button key={step.text} data-state={state} disabled={debugAnswer!==null} onClick={()=>answerDebug(index)} className={`exercise-answer-option rounded-md border p-3.5 text-left font-body text-body-md ${style}`}><MathContent>{step.text}</MathContent></button>;})}</div>{debugAnswer!==null&&<div className={`exercise-feedback ${chosenDebugCorrect?'is-correct':'is-incorrect'} rounded-md p-4 font-body text-body-sm`}><MathContent>{chosenDebugCorrect?debug.successText:debug.wrongHint}</MathContent></div>}</div>}
        {!generating && !generationError && tab==='speed' && speedQuestion && <div className="flex flex-col gap-4"><div className="flex flex-wrap items-center justify-between gap-3"><span className="rounded-full bg-subject-container text-on-subject-container px-3 py-1 font-label text-label-sm">Thử thách 30 giây · {SUBJECT_META[subject].short} {grade}</span><span className={`rounded-full px-4 py-1.5 font-mono text-mono-md ${speedSeconds<=8?'bg-error-container text-on-error-container':'bg-subject-container text-on-subject-container'}`}>{speedSeconds}s</span></div><p className="font-body text-body-sm text-on-surface-muted">Câu hỏi bám sát bài học hiện tại. Chọn đáp án trước khi hết giờ.</p><MathContent className="font-title text-title-md text-on-surface">{speedQuestion.question}</MathContent><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{speedQuestion.options.map((option,index)=>{const state=speedAnswer===null?'idle':index===speedQuestion.correctIndex?'correct':index===speedAnswer?'incorrect':'muted';return <button key={option} data-state={state} disabled={speedAnswer!==null||speedExpired} onClick={()=>answerSpeed(index)} className="exercise-answer-option rounded-md border p-3.5 text-left font-body text-body-md"><MathContent>{option}</MathContent></button>;})}</div>{speedExpired&&<p className="exercise-feedback is-incorrect rounded-md p-3 font-body text-body-sm">Hết giờ. Hãy tạo lượt mới và thử lại.</p>}{speedAnswer!==null&&<div className={`exercise-feedback ${speedCorrect?'is-correct':'is-incorrect'} rounded-md p-3 font-body text-body-sm`}><MathContent>{speedCorrect?speedQuestion.explanation:speedQuestion.wrongHint}</MathContent></div>}<button onClick={requestQuestion} disabled={generating} className="self-start rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm">Sinh bài mới từ bài hiện tại</button></div>}
      </div>
      <footer className="exercise-modal-footer px-5 py-3 border-t border-outline flex justify-between items-center"><span className="font-body text-[11px] text-on-surface-muted">EduMind · Luyện tập 3 bước</span><button onClick={onClose} className="rounded-full bg-surface-container border border-outline px-4 py-2 font-label text-label-sm">Đóng</button></footer>
    </section>
  </div>;
}
