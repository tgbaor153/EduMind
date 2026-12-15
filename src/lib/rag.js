import books from '../data/books.json';

const EMPTY_INDEX = { status: 'unavailable', lessons: [], chunks: [] };

const publicDataUrl = (fileName) => `${import.meta.env.BASE_URL || '/'}data/${fileName}`;

function parseJsonLines(value) {
  return value.split(/\r?\n/).filter(Boolean).flatMap((line) => {
    try {
      const record = JSON.parse(line);
      return record && typeof record === 'object' ? [record] : [];
    } catch {
      return [];
    }
  });
}

export async function loadRagIndex() {
  try {
    const [lessonResponse, chunkResponse] = await Promise.all([
      fetch(publicDataUrl('lesson-packages.json')),
      fetch(publicDataUrl('ocr-chunks.jsonl')),
    ]);
    if (!lessonResponse.ok || !chunkResponse.ok) return EMPTY_INDEX;

    const [packageData, rawChunks] = await Promise.all([
      lessonResponse.json(),
      chunkResponse.text(),
    ]);
    if (!Array.isArray(packageData?.lessons)) return EMPTY_INDEX;
    return {
      status: 'ready',
      lessons: packageData.lessons.filter((lesson) => lesson && typeof lesson === 'object'),
      chunks: parseJsonLines(rawChunks),
    };
  } catch {
    return EMPTY_INDEX;
  }
}

function normalize(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .replace(/^(?:bai|lesson)\s*\d+\s*[:.\-·]?\s*/i, '')
    .replace(/^(?:chuong|chapter)\s*(?:[ivxlcdm]+|\d+)\s*[:.\-·]?\s*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function meaningfulTokens(value = '') {
  return normalize(value).split(/\s+/).filter((token) => token && !/^\d+$/.test(token));
}

function tokenCoverage(left, right) {
  const a = new Set(meaningfulTokens(left));
  const b = new Set(meaningfulTokens(right));
  if (!a.size || !b.size) return 0;
  const overlap = [...a].filter((token) => b.has(token)).length;
  return overlap / Math.min(a.size, b.size);
}

function tokenJaccard(left, right) {
  const a = new Set(meaningfulTokens(left));
  const b = new Set(meaningfulTokens(right));
  if (!a.size || !b.size) return 0;
  const overlap = [...a].filter((token) => b.has(token)).length;
  return overlap / new Set([...a, ...b]).size;
}

function sameGrade(left, right) {
  return Number(left) === Number(right);
}

export function resolveRagLesson(lessons, { subject, grade, chapter, lesson, appLessonKey }) {
  const candidates = (lessons || []).filter((item) => (
    item?.status === 'ready'
    && item.subject === subject
    && sameGrade(item.grade, grade)
  ));
  const direct = candidates.find((item) => (
    item.appLessonKey === appLessonKey
    || (item.appChapterId === chapter?.id && Number(item.appLessonIndex) === Number(lesson?.index))
  ));
  if (direct) return direct;

  const currentTitle = lesson?.title || '';
  const currentChapter = chapter?.title || '';
  const lessonNumber = currentTitle.match(/^\s*bài\s*(\d+)/i)?.[1];
  if (lessonNumber) {
    const numberedCandidates = candidates.filter((item) => {
      const packageNumber = String(item.id || item.lessonId || '').match(/(?:bai|lesson)[-_]?0*(\d+)/i)?.[1];
      return packageNumber && Number(packageNumber) === Number(lessonNumber);
    });
    if (numberedCandidates.length === 1) {
      const numbered = numberedCandidates[0];
      if (tokenCoverage(currentTitle, numbered.lessonTitle) >= 0.5
        && tokenJaccard(currentChapter, numbered.chapterTitle) >= 0.25) return numbered;
    }
  }

  const exact = candidates.filter((item) => normalize(item.lessonTitle) === normalize(currentTitle));
  if (exact.length === 1) return exact[0];

  const ranked = candidates.map((item) => ({
    item,
    lessonScore: tokenCoverage(currentTitle, item.lessonTitle),
    chapterScore: tokenJaccard(currentChapter, item.chapterTitle),
  })).filter(({ lessonScore, chapterScore }) => lessonScore >= 0.75 && chapterScore >= 0.5)
    .sort((a, b) => (b.lessonScore + b.chapterScore) - (a.lessonScore + a.chapterScore));
  if (!ranked.length) return null;
  const first = ranked[0];
  const second = ranked[1];
  if (second && Math.abs((first.lessonScore + first.chapterScore) - (second.lessonScore + second.chapterScore)) < 0.12) return null;
  return first.item;
}

export function verifiedSourcesForLesson(lesson, chunks) {
  if (!lesson || lesson.status !== 'ready') return [];
  const wanted = new Set(lesson.sourceChunkIds || []);
  return (chunks || []).filter((chunk) => (
    wanted.has(chunk.chunkId)
    && chunk.ocrStatus === 'verified'
    && chunk.subject === lesson.subject
    && sameGrade(chunk.grade, lesson.grade)
    && (!lesson.bookId || !chunk.bookId || chunk.bookId === lesson.bookId)
    && (!lesson.chapterId || !chunk.chapterId || chunk.chapterId === lesson.chapterId)
    && (!lesson.id || !chunk.lessonId || chunk.lessonId === lesson.id)
    && typeof chunk.text === 'string'
    && chunk.text.trim().length > 0
  ));
}

const STOP_WORDS = new Set('va la cua cho trong voi mot nhung cac em minh ban bai hoc nao gi nhu the nao tai sao hay duoc de tu khi den co khong'.split(' '));

function queryTokens(value = '') {
  return meaningfulTokens(value).filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function scoreSource(source, tokens) {
  const body = queryTokens(`${source.sectionTitle || ''} ${source.lessonTitle || ''} ${source.text || ''}`);
  if (!body.length || !tokens.length) return 0;
  const frequencies = new Map();
  body.forEach((token) => frequencies.set(token, (frequencies.get(token) || 0) + 1));
  let score = 0;
  tokens.forEach((token) => {
    const frequency = frequencies.get(token) || 0;
    if (frequency) score += Math.min(2, 1 + Math.log2(frequency)) + (tokenCoverage(source.lessonTitle, token) ? 0.2 : 0);
  });
  return score / Math.sqrt(body.length);
}

export function retrieveVerifiedSources(lesson, chunks, query, limit = 4) {
  const sources = verifiedSourcesForLesson(lesson, chunks);
  if (!sources.length) return [];
  const tokens = queryTokens(query);
  const ranked = sources.map((source, index) => ({ source, index, score: scoreSource(source, tokens) }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  const matched = ranked.filter((item) => item.score > 0).slice(0, limit);
  // A question can use different wording from the OCR. In that case, stay inside
  // the selected, verified lesson package and provide only its first few chunks.
  return (matched.length ? matched : ranked.slice(0, limit)).map(({ source }) => source);
}

export function formatRagSources(sources) {
  return sources.map((source, index) => {
    const book = source.bookTitle || books.find((item) => item.id === source.bookId)?.title || source.bookId || 'SGK Kết nối tri thức';
    const page = Number.isInteger(Number(source.printedPage)) && Number(source.printedPage) > 0
      ? `trang in ${source.printedPage}`
      : Number.isInteger(Number(source.pdfPage)) && Number(source.pdfPage) > 0
        ? `trang PDF ${source.pdfPage}`
        : 'chưa có số trang đã xác minh';
    const location = [source.chapterTitle, source.lessonTitle, source.sectionTitle].filter(Boolean).join(' · ');
    return `[${index + 1}] ${book} · ${page}${location ? ` · ${location}` : ''}\n${source.text.trim()}`;
  }).join('\n\n');
}

export function citationForSource(source) {
  const book = source.bookTitle || books.find((item) => item.id === source.bookId)?.title || source.bookId || 'SGK Kết nối tri thức';
  const page = Number.isInteger(Number(source.printedPage)) && Number(source.printedPage) > 0
    ? `tr. ${source.printedPage}`
    : Number.isInteger(Number(source.pdfPage)) && Number(source.pdfPage) > 0
      ? `PDF tr. ${source.pdfPage}`
      : 'chưa xác minh trang';
  return `${book} · ${page}`;
}
