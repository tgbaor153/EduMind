import React, { useEffect, useState } from 'react';
import { EXERCISES_BY_SUBJECT, SUBJECT_META } from '../data/appData.js';
import { MathContent } from './MathContent.jsx';

const tabs = [
  { id: 'quiz', label: '1. Trắc nghiệm' },
  { id: 'debug', label: '2. Gỡ lỗi bài nháp' },
  { id: 'speed', label: '3. Thử thách 30s' },
];

export function ExerciseModal({ subject, grade, tab, retryIndex = 0, onTabChange, onClose, onCorrect, onMistake }) {
  const pack = EXERCISES_BY_SUBJECT[subject] || EXERCISES_BY_SUBJECT.toan;
  const [quizIndex, setQuizIndex] = useState(() => tab === 'quiz' ? retryIndex % pack.quizzes.length : 0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [debugAnswer, setDebugAnswer] = useState(null);
  const [speedSeconds, setSpeedSeconds] = useState(30);
  const [speedAnswer, setSpeedAnswer] = useState(null);
  const [speedIndex, setSpeedIndex] = useState(() => tab === 'speed' ? retryIndex % pack.quizzes.length : 0);
  const [speedExpired, setSpeedExpired] = useState(false);
  const quiz = pack.quizzes[quizIndex % pack.quizzes.length];
  const debug = pack.debug;
  const speedQuestion = pack.quizzes[speedIndex % pack.quizzes.length];
  const chosenQuizCorrect = quizAnswer === quiz.correctIndex;
  const chosenDebugCorrect = debugAnswer !== null && Boolean(debug.steps[debugAnswer]?.wrong);
  const speedCorrect = speedAnswer === speedQuestion.correctIndex;

  useEffect(() => {
    if (tab !== 'speed' || speedExpired || speedAnswer !== null) return undefined;
    const timer = window.setInterval(() => setSpeedSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [tab, speedExpired, speedAnswer]);

  useEffect(() => {
    if (tab !== 'speed' || speedSeconds !== 0 || speedAnswer !== null || speedExpired) return;
    setSpeedExpired(true);
    onMistake({
      title: speedQuestion.errorTitle,
      lessonTag: `${SUBJECT_META[subject].name} ${grade} · Thử thách 30s`,
      subject,
      grade,
      category: speedQuestion.errorCategory,
      wrongStep: 'Hết thời gian, chưa gửi đáp án.',
      gap: speedQuestion.errorGap,
      questionText: speedQuestion.question,
      retryKey: `speed:${subject}:${grade}:${speedIndex}`,
      retryTab: 'speed',
      retryIndex: speedIndex,
    });
  }, [tab, speedSeconds, speedAnswer, speedExpired, speedQuestion, speedIndex, subject, grade, onMistake]);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const recordQuizMistake = (question, chosenIndex, questionIndex, retryTab) => onMistake({
    title: question.errorTitle,
    lessonTag: `${SUBJECT_META[subject].name} ${grade} · Luyện tập`,
    subject, grade, category: question.errorCategory,
    wrongStep: question.options[chosenIndex], gap: question.errorGap,
    questionText: question.question,
    retryKey: `${retryTab}:${subject}:${grade}:${questionIndex}`,
    retryTab,
    retryIndex: questionIndex,
  });

  const answerQuiz = (index) => {
    if (quizAnswer !== null) return;
    setQuizAnswer(index);
    if (index === quiz.correctIndex) onCorrect({ retryTab: 'quiz', retryIndex: quizIndex });
    else recordQuizMistake(quiz, index, quizIndex, 'quiz');
  };

  const answerDebug = (index) => {
    if (debugAnswer !== null) return;
    setDebugAnswer(index);
    if (debug.steps[index]?.wrong) onCorrect({ retryTab: 'debug', retryIndex: 0 });
    else onMistake({
      title: debug.errorTitle,
      lessonTag: `${SUBJECT_META[subject].name} ${grade} · Gỡ lỗi`,
      subject, grade, category: 'Phân tích lời giải',
      wrongStep: debug.steps[index].text,
      gap: debug.errorGap,
      questionText: debug.problemTag,
      retryKey: `debug:${subject}:${grade}`,
      retryTab: 'debug',
      retryIndex: 0,
    });
  };

  const answerSpeed = (index) => {
    if (speedAnswer !== null || speedExpired) return;
    setSpeedAnswer(index);
    if (index === speedQuestion.correctIndex) onCorrect({ retryTab: 'speed', retryIndex: speedIndex });
    else recordQuizMistake(speedQuestion, index, speedIndex, 'speed');
  };

  const nextQuiz = () => { setQuizIndex((index)=>(index+1)%pack.quizzes.length); setQuizAnswer(null); };
  const newSpeedTask = () => { setSpeedIndex((index)=>(index+1)%pack.quizzes.length); setSpeedSeconds(30); setSpeedAnswer(null); setSpeedExpired(false); };

  return <div className="exercise-modal-backdrop fixed inset-0 z-[70] bg-slate-950/55 flex items-center justify-center p-3 sm:p-6" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)onClose();}}>
    <section className="exercise-modal-panel w-[min(94vw,900px)] max-h-[88dvh] min-h-[min(70vh,560px)] rounded-xl bg-surface border border-outline shadow-2xl overflow-hidden flex flex-col" role="dialog" aria-modal="true" aria-labelledby="exercise-modal-title">
      <header className="px-5 py-4 border-b border-outline flex items-start justify-between gap-3"><div><h2 id="exercise-modal-title" className="font-headline text-headline-md text-on-surface">Luyện tập & Bài tập đổi số</h2><p className="font-body text-body-sm text-on-surface-muted mt-1">Lộ trình 3 bước làm chủ kiến thức theo đúng môn đang học.</p></div><button onClick={onClose} className="rounded-full p-2 hover:bg-surface-container text-on-surface-muted" aria-label="Đóng">×</button></header>
      <div className="exercise-modal-tabs flex flex-wrap gap-1 px-4 pt-3 border-b border-outline">{tabs.map((item)=><button key={item.id} aria-pressed={tab===item.id} onClick={()=>onTabChange(item.id)} className={`exercise-tab rounded-t-lg px-3 py-2 font-label text-label-sm ${tab===item.id?'bg-primary-container text-on-primary-container border-b-2 border-primary':'text-on-surface-muted hover:bg-surface-container'}`}>{item.label}</button>)}</div>
      <div className="exercise-modal-content flex-1 overflow-y-auto p-4 sm:p-6">
        {tab==='quiz' && <div className="flex flex-col gap-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-primary-container text-on-primary-container px-3 py-1 font-label text-label-sm">Câu hỏi phản hồi tức thì · {SUBJECT_META[subject].short} {grade}</span><button onClick={nextQuiz} className="rounded-full bg-surface border border-outline px-3 py-1 font-label text-label-sm">Đổi câu khác</button></div><MathContent className="font-title text-title-md text-on-surface">{quiz.question}</MathContent><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{quiz.options.map((option,index)=>{
          const selected=index===quizAnswer;const correct=index===quiz.correctIndex;
          const style=quizAnswer===null?'bg-surface border-outline hover:border-primary':correct?'bg-success-container border-success text-on-success-container':selected?'bg-error-container border-error text-on-error-container':'bg-surface-container border-outline opacity-60';
          return <button key={option} data-state={quizAnswer===null?'idle':correct?'correct':selected?'incorrect':'muted'} disabled={quizAnswer!==null} onClick={()=>answerQuiz(index)} className={`exercise-answer-option rounded-md border p-3.5 text-left font-body text-body-md transition-colors ${style}`}><MathContent>{option}</MathContent></button>;
        })}</div>{quizAnswer!==null&&<div className={`exercise-feedback ${chosenQuizCorrect?'is-correct':'is-incorrect'} rounded-md p-4 font-body text-body-sm`}><strong>{chosenQuizCorrect?'Chính xác!':'Chưa chính xác.'}</strong><MathContent className="mt-1">{chosenQuizCorrect?quiz.explanation:quiz.wrongHint+' Đã tự động lưu vào Sổ lỗi sai.'}</MathContent></div>}</div>}
        {tab==='debug' && <div className="flex flex-col gap-4"><span className="rounded-full bg-subject-container text-on-subject-container px-3 py-1 font-label text-label-sm self-start">{debug.problemTag}</span><h3 className="font-title text-title-md text-on-surface">Tìm bước giải bị sai trong bài nháp dưới đây:</h3><div className="flex flex-col gap-2.5">{debug.steps.map((step,index)=>{const selected=index===debugAnswer;const wrong=Boolean(step.wrong);const style=debugAnswer===null?'bg-surface border-outline hover:border-primary':selected?(wrong?'bg-error-container border-error text-on-error-container':'bg-success-container border-success text-on-success-container'):(wrong?'bg-success-container/50 border-success/50':'bg-surface-container border-outline opacity-60');const state=debugAnswer===null?'idle':selected?(wrong?'correct':'incorrect'):wrong?'correct':'muted';return <button key={step.text} data-state={state} disabled={debugAnswer!==null} onClick={()=>answerDebug(index)} className={`exercise-answer-option rounded-md border p-3.5 text-left font-body text-body-md ${style}`}><MathContent>{step.text}</MathContent></button>;})}</div>{debugAnswer!==null&&<div className={`exercise-feedback ${chosenDebugCorrect?'is-correct':'is-incorrect'} rounded-md p-4 font-body text-body-sm`}><MathContent>{chosenDebugCorrect?debug.successText:debug.wrongHint}</MathContent></div>}</div>}
        {tab==='speed' && <div className="flex flex-col gap-4"><div className="flex flex-wrap items-center justify-between gap-3"><span className="rounded-full bg-subject-container text-on-subject-container px-3 py-1 font-label text-label-sm">Thử thách đổi số tự động</span><span className={`rounded-full px-4 py-1.5 font-mono text-mono-md ${speedSeconds<=8?'bg-error-container text-on-error-container':'bg-subject-container text-on-subject-container'}`}>{speedSeconds}s</span></div><p className="font-body text-body-sm text-on-surface-muted">Hoàn thành trước khi hết 30 giây. Câu hỏi được lấy từ ngân hàng bài tập của môn hiện tại.</p><MathContent className="font-title text-title-md text-on-surface">{speedQuestion.question}</MathContent><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{speedQuestion.options.map((option,index)=>{const state=speedAnswer===null?'idle':index===speedQuestion.correctIndex?'correct':index===speedAnswer?'incorrect':'muted';return <button key={option} data-state={state} disabled={speedAnswer!==null||speedExpired} onClick={()=>answerSpeed(index)} className="exercise-answer-option rounded-md border p-3.5 text-left font-body text-body-md"><MathContent>{option}</MathContent></button>;})}</div>{speedExpired&&<p className="exercise-feedback is-incorrect rounded-md p-3 font-body text-body-sm">Hết giờ. Hãy tạo lượt mới và thử lại.</p>}{speedAnswer!==null&&<div className={`exercise-feedback ${speedCorrect?'is-correct':'is-incorrect'} rounded-md p-3 font-body text-body-sm`}>{speedCorrect?speedQuestion.explanation:speedQuestion.wrongHint}</div>}<button onClick={newSpeedTask} className="self-start rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm">Sinh bài mới</button></div>}
      </div>
      <footer className="exercise-modal-footer px-5 py-3 border-t border-outline flex justify-between items-center"><span className="font-body text-[11px] text-on-surface-muted">EduMind · Luyện tập 3 bước</span><button onClick={onClose} className="rounded-full bg-surface-container border border-outline px-4 py-2 font-label text-label-sm">Đóng</button></footer>
    </section>
  </div>;
}
