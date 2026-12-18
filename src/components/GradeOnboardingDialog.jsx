import React, { useState } from 'react';
import { SUBJECT_META } from '../data/appData.js';

const GRADES = ['10', '11', '12'];
const SELECTABLE_SUBJECTS = Object.entries(SUBJECT_META).filter(([key]) => key !== 'van');

export function GradeOnboardingDialog({
  open,
  email = '',
  initialGrade = '10',
  initialSubject = 'toan',
  onConfirm,
}) {
  const [grade, setGrade] = useState(String(initialGrade || '10'));
  const [subject, setSubject] = useState(
    SELECTABLE_SUBJECTS.some(([key]) => key === initialSubject) ? initialSubject : 'toan'
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grade-onboarding-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-outline p-6 shadow-2xl"
        style={{
          backgroundColor: 'rgb(var(--c-surface))',
          color: 'rgb(var(--c-on-surface))',
        }}
      >
        <p className="font-label text-label-sm uppercase tracking-wide text-primary">
          Thiết lập tài khoản mới
        </p>
        <h2
          id="grade-onboarding-title"
          className="mt-1 font-headline text-headline-md text-on-surface"
        >
          Em đang học lớp nào?
        </h2>
        <p className="mt-2 font-body text-body-sm text-on-surface-muted">
          {email ? `Đã đăng nhập với ${email}. ` : ''}
          EduMind sẽ mặc định mở sẵn khối lớp và môn học này mỗi khi em quay lại.
        </p>

        <div className="mt-5">
          <p className="mb-2 font-label text-label-sm text-on-surface">Chọn khối lớp</p>
          <div className="grid grid-cols-3 gap-2.5">
            {GRADES.map((item) => {
              const selected = grade === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setGrade(item)}
                  className="min-h-11 rounded-xl border px-3 py-2 font-label text-label-sm font-bold transition-all"
                  style={selected ? {
                    backgroundColor: 'rgb(var(--c-primary))',
                    borderColor: 'rgb(var(--c-primary))',
                    color: 'rgb(var(--c-on-primary))',
                  } : {
                    backgroundColor: 'rgb(var(--c-surface-container))',
                    borderColor: 'rgb(var(--c-outline))',
                    color: 'rgb(var(--c-on-surface))',
                  }}
                >
                  Lớp {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-2 font-label text-label-sm text-on-surface">Chọn môn bắt đầu</p>
          <div className="grid grid-cols-3 gap-2.5">
            {SELECTABLE_SUBJECTS.map(([key, meta]) => {
              const selected = subject === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSubject(key)}
                  className="min-h-11 rounded-xl border px-3 py-2 font-label text-label-sm font-bold transition-all"
                  style={selected ? {
                    backgroundColor: 'rgb(var(--c-subject))',
                    borderColor: 'rgb(var(--c-subject))',
                    color: 'rgb(var(--c-on-subject))',
                  } : {
                    backgroundColor: 'rgb(var(--c-surface-container))',
                    borderColor: 'rgb(var(--c-outline))',
                    color: 'rgb(var(--c-on-surface))',
                  }}
                >
                  {meta.short || meta.name}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onConfirm({ grade, subject })}
          className="ed-btn-primary mt-6 w-full min-h-12 rounded-xl"
        >
          Lưu lớp mặc định & bắt đầu học →
        </button>
      </div>
    </div>
  );
}