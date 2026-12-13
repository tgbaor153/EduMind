import books from '../data/books.json';

export const SUBJECTS = [
  { id: 'toan', label: 'Toán học', icon: '∑', tone: 'violet' },
  { id: 'ly', label: 'Vật lí', icon: '⌁', tone: 'blue' },
  { id: 'hoa', label: 'Hóa học', icon: '⚗', tone: 'orange' },
];
export const GRADES = [10, 11, 12];
export const BOOKS = books;

export async function loadLessonData() {
  const [packageResponse, chunksResponse] = await Promise.all([
    fetch('/data/lesson-packages.json'),
    fetch('/data/ocr-chunks.jsonl'),
  ]);
  if (!packageResponse.ok || !chunksResponse.ok) throw new Error('Không tải được dữ liệu bài học.');
  const packageData = await packageResponse.json();
  const rawChunks = await chunksResponse.text();
  const chunks = rawChunks.split(/\r?\n/).filter(Boolean).flatMap((line) => {
    try { return [JSON.parse(line)]; } catch { return []; }
  });
  return { lessons: packageData.lessons ?? [], chunks };
}

export function sourcesForLesson(lesson, chunks) {
  const wanted = new Set(lesson?.sourceChunkIds ?? []);
  return chunks.filter((chunk) => wanted.has(chunk.chunkId));
}

export function verifiedSourcesForLesson(lesson, chunks) {
  if (lesson?.status !== 'ready') return [];
  return sourcesForLesson(lesson, chunks).filter((chunk) => chunk.ocrStatus === 'verified');
}
