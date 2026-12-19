import books from '../data/books.json';

const EMPTY_INDEX = { status: 'unavailable', lessons: [], chunks: [] };
const MIN_PUBLISHED_OCR_CONFIDENCE = 90;
const KNOWN_DAMAGED_CHUNK_IDS = new Set([
  'toan10_tap1-p009-c01',
  'toan10_tap1-p079-c01',
  'toan10_tap1-p079-c02',
  'toan11_tap1-p015-c01',
]);
const KNOWN_DAMAGED_LESSON_IDS = new Set([
  // The publisher marked these excerpts verified, but page-level review found
  // OCR corruption across the lesson sets. Use each lesson's curated summary.
  'toan10_tap1-bai-03',
  'toan10_tap1-bai-04',
  'toan11_tap1-bai-08',
]);

const publicDataUrl = (fileName) => `${import.meta.env.BASE_URL || '/'}data/${fileName}`;

export function sanitizeOcrText(value = '') {
  const keepCase = (match, replacement) => {
    if (match === match.toLocaleUpperCase('vi')) return replacement.toLocaleUpperCase('vi');
    if (match[0] === match[0].toLocaleUpperCase('vi')) return replacement[0].toLocaleUpperCase('vi') + replacement.slice(1);
    return replacement;
  };
  return String(value)
    .replace(/\r/g, '')
    .replace(/[\u200b\u200c\u200d\ufeff]/g, '')
    .replace(/(^|\n)\s*[iIl1|!'"`~*]{1,3}["”’]\s+(?=\p{Lu})/gu, '$1')
    .replace(/\bAT\s+(?=Galilei\b)/g, '')
    .replace(/Thuậtngữ/g, 'Thuật ngữ')
    .replace(/\bVAT\s*L[IÍ](?![\p{L}\p{N}])/gu, 'VẬT LÍ')
    .replace(/\bvat\s*li\b/g, 'vật lí')
    .replace(/\bbat\s+phương\s+trình\b/giu, (match) => keepCase(match, 'bất phương trình'))
    .replace(/\bbậc\s+nhất\s+hai\s+(?:an|ân|&n)\b/giu, (match) => keepCase(match, 'bậc nhất hai ẩn'))
    .replace(/\bhai\s+(?:an|ân)\b/giu, (match) => keepCase(match, 'hai ẩn'))
    .replace(/\bbậc\s+nhât\b/giu, (match) => keepCase(match, 'bậc nhất'))
    .replace(/\bmiên\s+nghiệm\b/giu, (match) => keepCase(match, 'miền nghiệm'))
    .replace(/\btoa\s+độ\b/giu, (match) => keepCase(match, 'tọa độ'))
    .replace(/\bnhư\s+vay\b/giu, (match) => keepCase(match, 'như vậy'))
    .replace(/\bbù\s+16\b/giu, (match) => keepCase(match, 'bù lỗ'))
    .replace(/\bSosánh\b/giu, (match) => keepCase(match, 'So sánh'))
    .replace(/\bnguyên\s+tử\s+khói\b/giu, (match) => keepCase(match, 'nguyên tử khối'))
    .replace(/(?<!\p{L})đơn\s+vi\s+điện\s+tích(?!\p{L})/giu, (match) => keepCase(match, 'đơn vị điện tích'))
    .replace(/(?<!\p{L})đồi\s+với(?!\p{L})/giu, (match) => keepCase(match, 'đối với'))
    .replace(/\bchiêu\s+điện\s+tích\b/giu, (match) => keepCase(match, 'chiều điện tích'))
    .replace(/\btăng\s+dân\b/giu, (match) => keepCase(match, 'tăng dần'))
    .replace(/\bkhí\s+hiêm\b/giu, (match) => keepCase(match, 'khí hiếm'))
    .replace(/(?<!\p{L})điên\s+vào(?!\p{L})/giu, (match) => keepCase(match, 'điền vào'))
    .replace(/\bcầu\s+hình\s+electron\b/giu, (match) => keepCase(match, 'cấu hình electron'))
    .replace(/Người\s+tim\s+ra/g, 'Người tìm ra')
    .replace(/\bcủng\s+cb\b/giu, (match) => keepCase(match, 'củng cố'))
    .replace(/\bPa\s+học\b/giu, (match) => keepCase(match, 'các em học'))
    .replace(/kí hiệu\s+v,\s*3/giu, 'kí hiệu ∀, ∃')
    .replace(/các kí hiệu:\s*v,\s*3/giu, 'các kí hiệu: ∀, ∃')
    .replace(/điều kiện cân và đủ/giu, (match) => keepCase(match, 'điều kiện cần và đủ'))
    .replace(/xuất hiên/giu, (match) => keepCase(match, 'xuất hiện'))
    .replace(/hong hình was/giu, (match) => keepCase(match, 'trong hình vẽ:'))
    .replace(/Có bao nhiêu con vật xuất hiện trong hình vẽ:\s*Có 5 con vật xuất hiện\s*Có 6 con vật xuất hiện trong hình vẽ\.\s*trong hình vẽ\./giu, 'Có bao nhiêu con vật xuất hiện trong hình vẽ? A. Có 5 con vật xuất hiện trong hình vẽ. B. Có 6 con vật xuất hiện trong hình vẽ.')
    .replace(/Mệnh đề\s+°\s*Thiết lập/giu, 'Mệnh đề: Thiết lập')
    .replace(/ứng dung/giu, (match) => keepCase(match, 'ứng dụng'))
    .replace(/do thị/giu, (match) => keepCase(match, 'đồ thị'))
    .replace(/đồ thi/giu, (match) => keepCase(match, 'đồ thị'))
    .replace(/vân để/giu, (match) => keepCase(match, 'vấn đề'))
    .replace(/cực tiều/giu, (match) => keepCase(match, 'cực tiểu'))
    .replace(/cực tiêu/giu, (match) => keepCase(match, 'cực tiểu'))
    .replace(/cực tidy/giu, (match) => keepCase(match, 'cực trị'))
    .replace(/cực tri/giu, (match) => keepCase(match, 'cực trị'))
    .replace(/ham số/giu, (match) => keepCase(match, 'hàm số'))
    .replace(/thuậtngữ/giu, (match) => keepCase(match, 'thuật ngữ'))
    .replace(/kien thức/giu, (match) => keepCase(match, 'kiến thức'))
    .replace(/bang biến thiên/giu, (match) => keepCase(match, 'bảng biến thiên'))
    .replace(/dầu đạo hàm/giu, (match) => keepCase(match, 'dấu đạo hàm'))
    .replace(/đồ thi hàm số/giu, (match) => keepCase(match, 'đồ thị hàm số'))
    .replace(/hàm so/giu, (match) => keepCase(match, 'hàm số'))
    .replace(/chat điểm/giu, (match) => keepCase(match, 'chất điểm'))
    .replace(/chuyền động/giu, (match) => keepCase(match, 'chuyển động'))
    .replace(/thời gian nào thi/giu, (match) => keepCase(match, 'thời gian nào thì'))
    .replace(/s\(f\)/g, 's(t)')
    .replace(/được cho bởi công thức s\(\)\s*=\s*-?\d+f[^.\n]*/giu, 'được cho bởi [công thức bị lỗi OCR, cần đối chiếu bản gốc]')
    .replace(/hinh\s+(\d+(?:\.\d+)?)/giu, (match) => keepCase(match, 'hình ') + match.match(/\d+(?:\.\d+)?$/)[0])
    .replace(/\bLm\s+mm\.\s*\.\s*mm\b/giu, '')
    .replace(/\bVt\s*\|\s*Khoa\b/giu, '')
    .replace(/\bE\s*=\s*m\.c2\b/g, '$E = mc^2$');
}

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
      chunks: parseJsonLines(rawChunks).map((chunk) => ({
        ...chunk,
        text: sanitizeOcrText(chunk.text || ''),
      })),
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

export function isCleanRagChunk(chunk) {
  if (!chunk || chunk.ocrStatus !== 'verified') return false;
  if (typeof chunk.text !== 'string') return false;
  if (KNOWN_DAMAGED_CHUNK_IDS.has(chunk.chunkId)) return false;
  if (typeof chunk.ocrConfidence === 'number' && chunk.ocrConfidence < MIN_PUBLISHED_OCR_CONFIDENCE) return false;
  const text = chunk.text.trim();
  if (text.length < 30) return false;
  const alnum = (text.match(/[a-zA-ZÀ-ỹ0-9]/g) || []).length;
  if (alnum / text.length < 0.45) return false;
  if (/[|~_]{2,}|\.{5,}/.test(text)) return false;

  // OCR confidence alone misses some long, visibly garbled passages. This
  // conservative signal catches text dominated by short fragments without
  // Vietnamese diacritics; curated lesson summaries are used as fallback.
  if (text.length >= 240) {
    const words = text.match(/\p{L}+/gu) || [];
    const shortWordRatio = words.filter((word) => word.length <= 2).length / Math.max(1, words.length);
    const vietnameseWordRatio = words.filter((word) => /[ăâđêôơưĂÂĐÊÔƠƯ]/u.test(word)).length / Math.max(1, words.length);
    if (shortWordRatio >= 0.5 && vietnameseWordRatio < 0.27 && alnum / text.length < 0.62) return false;
  }
  return true;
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
  const candidates = (chunks || []).filter((chunk) => wanted.has(chunk.chunkId));
  const sources = KNOWN_DAMAGED_LESSON_IDS.has(lesson.id) ? [] : candidates.filter((chunk) => (
    wanted.has(chunk.chunkId)
    && isCleanRagChunk(chunk)
    && chunk.subject === lesson.subject
    && sameGrade(chunk.grade, lesson.grade)
    && (!lesson.bookId || !chunk.bookId || chunk.bookId === lesson.bookId)
    && (!lesson.chapterId || !chunk.chapterId || chunk.chapterId === lesson.chapterId)
    && (!lesson.id || !chunk.lessonId || chunk.lessonId === lesson.id)
  ));
  const sourceWasOmitted = sources.length === 0 || sources.length < wanted.size;
  const summaryParts = [String(lesson.coreIdea || '').trim()];
  const steps = (lesson.steps || [])
    .filter((step) => String(step?.text || '').trim())
    .map((step, index) => `Bước ${index + 1}${step.title ? ` · ${step.title}` : ''}: ${String(step.text).trim()}`);
  if (steps.length) summaryParts.push(`Các bước học:\n${steps.join('\n')}`);
  if (String(lesson.realWorldExample || '').trim()) summaryParts.push(`Ví dụ liên hệ:\n${String(lesson.realWorldExample).trim()}`);
  if (lesson.misconceptions?.length) summaryParts.push(`Điểm cần tránh nhầm:\n${lesson.misconceptions.slice(0, 3).join('\n')}`);
  const summary = summaryParts.filter(Boolean).join('\n\n');
  if (!sourceWasOmitted || !summary) return sources;

  return [...sources, {
    chunkId: `${lesson.id || 'lesson'}::curated-summary`,
    sourceType: 'curated-summary',
    ocrStatus: 'curated',
    subject: lesson.subject,
    grade: lesson.grade,
    bookId: lesson.bookId,
    chapterId: lesson.chapterId,
    chapterTitle: lesson.chapterTitle,
    lessonId: lesson.id,
    lessonTitle: lesson.lessonTitle,
    sectionTitle: 'Tóm lược kiến thức đã chuẩn hóa',
    text: summary,
    omittedSourceCount: Math.max(0, candidates.length - sources.length),
    missingSourceCount: Math.max(0, wanted.size - candidates.length),
  }];
}

const STOP_WORDS = new Set('va la cua cho trong voi mot nhung cac em minh ban bai hoc nao nay gi nhu the nao tai sao hay duoc de tu khi den co khong giai thich lai tom tat noi dung tong quan'.split(' '));

function contentTokens(value = '') {
  return meaningfulTokens(value).filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function queryTokens(value = '') {
  return [...new Set(contentTokens(value))];
}

function scoreSource(source, tokens, tokenWeights) {
  const body = contentTokens(`${source.sectionTitle || ''} ${source.text || ''}`);
  if (!body.length || !tokens.length) return { score: 0, matchRatio: 0 };
  const frequencies = new Map();
  body.forEach((token) => frequencies.set(token, (frequencies.get(token) || 0) + 1));
  let score = 0;
  let matchedWeight = 0;
  let matchedTokenCount = 0;
  tokens.forEach((token, index) => {
    const frequency = frequencies.get(token) || 0;
    if (frequency) {
      const weight = tokenWeights[index];
      matchedWeight += weight;
      matchedTokenCount += 1;
      score += weight * Math.min(2, 1 + Math.log2(frequency));
    }
  });
  const bodyBigrams = new Set(body.slice(1).map((token, index) => `${body[index]} ${token}`));
  const queryBigrams = tokens.slice(1).map((token, index) => `${tokens[index]} ${token}`);
  const matchedPhraseCount = queryBigrams.filter((phrase) => bodyBigrams.has(phrase)).length;
  const totalWeight = tokenWeights.reduce((sum, weight) => sum + weight, 0);
  return {
    score: score / Math.sqrt(body.length),
    matchRatio: totalWeight ? matchedWeight / totalWeight : 0,
    matchedTokenCount,
    matchedPhraseCount,
  };
}

export function retrieveVerifiedSources(lesson, chunks, query, limit = 4) {
  const sources = verifiedSourcesForLesson(lesson, chunks);
  if (!sources.length) return [];
  const tokens = queryTokens(query);
  const tokenWeights = tokens.map((token) => {
    const documentFrequency = sources.reduce((count, source) => (
      count + (new Set(contentTokens(`${source.sectionTitle || ''} ${source.text || ''}`)).has(token) ? 1 : 0)
    ), 0);
    const documentCount = sources.length;
    const inverseFrequency = Math.log(1 + ((documentCount - documentFrequency + 0.5) / (documentFrequency + 0.5)));
    return 1 + inverseFrequency;
  });
  const ranked = sources.map((source, index) => ({ source, index, ...scoreSource(source, tokens, tokenWeights) }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  if (!tokens.length) return ranked.slice(0, limit).map(({ source }) => source);
  const requiredPhrases = tokens.length >= 5 ? 2 : tokens.length >= 3 ? 1 : 0;
  const matched = ranked.filter((item) => (
    item.score > 0
    && item.matchRatio >= 0.75
    && item.matchedTokenCount >= Math.min(2, tokens.length)
    && item.matchedPhraseCount >= requiredPhrases
  )).slice(0, limit);
  return matched.map(({ source }) => source);
}

function parseRagTarget(query, defaults = {}) {
  const raw = String(query || '');
  const folded = raw.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const lessonNumber = folded.match(/\b(?:bai|lesson)\s*0*(\d+)\b/)?.[1];
  const chapterLabel = folded.match(/\b(?:chuong|chapter)\s*(iv|iii|ii|i|viii|vii|vi|ix|x|\d+)\b/)?.[1];
  const gradeLabel = folded.match(/\blop\s*(10|11|12)\b/)?.[1]
    || folded.match(/\b(?:toan|vat li|vat ly|li|ly|hoa|hoa hoc|van|ngu van)\s*(10|11|12)\b/)?.[1];
  let subject = '';
  if (/\btoan(?: hoc)?\b/.test(folded)) subject = 'toan';
  else if (/\b(?:vat li|vat ly|vat li hoc|vat ly hoc|mon li|mon ly)\b|\bly\s*(?:lop\s*)?(?:10|11|12)\b/.test(folded)) subject = 'ly';
  else if (/\bhoa(?: hoc)?\b|\bmon hoa\b/.test(folded)) subject = 'hoa';
  else if (/\b(?:ngu van|van hoc|mon van|van)\b/.test(folded)) subject = 'van';

  return {
    lessonNumber: lessonNumber ? Number(lessonNumber) : null,
    chapterNumber: chapterLabel ? (Number(chapterLabel) || romanToNumber(chapterLabel)) : null,
    grade: gradeLabel || (lessonNumber || chapterLabel ? String(defaults.grade || '') : ''),
    subject: subject || (lessonNumber || chapterLabel ? String(defaults.subject || '') : ''),
  };
}

function romanToNumber(value = '') {
  const values = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
  const roman = String(value).toLowerCase();
  if (!/^[ivxlcdm]+$/.test(roman)) return 0;
  let total = 0;
  for (let index = 0; index < roman.length; index += 1) {
    const current = values[roman[index]];
    const next = values[roman[index + 1]] || 0;
    total += current < next ? -current : current;
  }
  return total;
}

function chapterNumber(title = '') {
  const label = String(title).match(/\b(?:chương|chapter)\s*(iv|iii|ii|i|viii|vii|vi|ix|x|\d+)\b/i)?.[1];
  return label ? Number(label) || romanToNumber(label) : 0;
}

export function findRagLessonsForQuery(lessons, query, defaults = {}) {
  const target = parseRagTarget(query, defaults);
  if (!target.lessonNumber && !target.chapterNumber) return [];
  return (lessons || []).filter((lesson) => (
    lesson?.status === 'ready'
    && (!target.subject || lesson.subject === target.subject)
    && (!target.grade || sameGrade(lesson.grade, target.grade))
    && (!target.lessonNumber || Number(lesson.lessonNumber) === target.lessonNumber)
    && (!target.chapterNumber || chapterNumber(lesson.chapterTitle) === target.chapterNumber)
  ));
}

export function retrieveGlobalVerifiedSources(lessons, chunks, query, limit = 4) {
  const sourceLessonById = new Map();
  const sources = [];
  for (const lesson of lessons || []) {
    if (lesson?.status !== 'ready') continue;
    for (const source of verifiedSourcesForLesson(lesson, chunks)) {
      if (!sourceLessonById.has(source.chunkId)) {
        sourceLessonById.set(source.chunkId, lesson);
        sources.push(source);
      }
    }
  }
  const tokens = queryTokens(query);
  if (!sources.length || !tokens.length) return [];
  const tokenWeights = tokens.map((token) => {
    const documentFrequency = sources.reduce((count, source) => (
      count + (new Set(contentTokens(`${source.sectionTitle || ''} ${source.text || ''}`)).has(token) ? 1 : 0)
    ), 0);
    return 1 + Math.log(1 + ((sources.length - documentFrequency + 0.5) / (documentFrequency + 0.5)));
  });
  const ranked = sources.map((source, index) => ({
    source,
    lesson: sourceLessonById.get(source.chunkId),
    index,
    ...scoreSource(source, tokens, tokenWeights),
  })).sort((a, b) => b.score - a.score || a.index - b.index);
  const requiredPhrases = tokens.length >= 5 ? 2 : tokens.length >= 3 ? 1 : 0;
  return ranked.filter((item) => (
    item.score > 0
    && item.matchRatio >= 0.75
    && item.matchedTokenCount >= Math.min(2, tokens.length)
    && item.matchedPhraseCount >= requiredPhrases
  )).slice(0, limit);
}

export function formatRagSources(sources) {
  return sources.map((source, index) => {
    const location = [source.chapterTitle, source.lessonTitle, source.sectionTitle].filter(Boolean).join(' · ');
    return `[${index + 1}] ${citationForSource(source)}${location ? ` · ${location}` : ''}\n${source.text.trim()}`;
  }).join('\n\n');
}

export function citationForSource(source) {
  if (source?.sourceType === 'curated-summary') return 'Tóm lược kiến thức đã chuẩn hóa · EduMind (không phải trích đoạn SGK)';
  const book = source.bookTitle || books.find((item) => item.id === source.bookId)?.title || source.bookId || 'SGK Kết nối tri thức';
  const page = Number.isInteger(Number(source.printedPage)) && Number(source.printedPage) > 0
    ? `tr. ${source.printedPage}`
    : Number.isInteger(Number(source.pdfPage)) && Number(source.pdfPage) > 0
      ? `PDF tr. ${source.pdfPage}`
      : 'chưa xác minh trang';
  return `${book} · ${page}`;
}
