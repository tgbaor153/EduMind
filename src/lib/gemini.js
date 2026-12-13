const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const appCheckSiteKey = import.meta.env.VITE_RECAPTCHA_V3_SITE_KEY;
let appCheckInitialized = false;

export async function generateTutorFollowup({ lesson, sources, response }) {
  if (lesson?.status !== 'ready' || !sources?.length || sources.some((source) => source.ocrStatus !== 'verified')) {
    throw new Error('Gia sư AI chỉ hoạt động khi bài học và mọi trích đoạn nguồn đã được rà soát, xác nhận.');
  }
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
    throw new Error('Chưa cấu hình Firebase AI Logic. Sao chép .env.example thành .env.local và điền cấu hình Firebase.');
  }
  if (!appCheckSiteKey) throw new Error('Chưa cấu hình reCAPTCHA cho Firebase App Check.');

  const [{ initializeApp, getApps }, { getAI, getGenerativeModel, GoogleAIBackend }, { initializeAppCheck, ReCaptchaV3Provider }] = await Promise.all([
    import('firebase/app'), import('firebase/ai'), import('firebase/app-check'),
  ]);
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  if (!appCheckInitialized) {
    initializeAppCheck(app, { provider: new ReCaptchaV3Provider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
    appCheckInitialized = true;
  }
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  const model = getGenerativeModel(ai, { model: 'gemini-4-hydrogen' });
  const sourceText = sources.map((source, index) => {
    const title = `${source.bookTitle ?? lesson.bookId}, ${source.chapterTitle ?? lesson.chapterTitle}, trang ${source.printedPage ?? source.pdfPage ?? '?'}`;
    return `[S${index + 1}] ${title}\n${source.text}`;
  }).join('\n\n');
  const prompt = `Bạn là gia sư EduMind cho học sinh THPT. Hãy diễn đạt tiếng Việt tự nhiên, gợi mở và cuốn hút; không đưa đáp án ngay nếu học sinh có thể tự suy luận. Chỉ dùng các nguồn dưới đây cho kiến thức sách. Nếu nguồn không đủ, nói rõ giới hạn. Không bịa số trang. Với mỗi khẳng định quan trọng, gắn mã nguồn [S1], [S2] tương ứng.\n\nBài: ${lesson.lessonTitle}\nÝ chính cố định: ${lesson.coreIdea}\nPhản hồi của học sinh: ${response}\n\nTài liệu đã truy hồi:\n${sourceText}\n\nHãy phản hồi theo cấu trúc: 1) một câu gợi mở hoặc xác nhận cảm xúc học tập; 2) giải thích thêm bằng từng nấc ngắn; 3) một câu hỏi/bài tập nhỏ để học sinh tự thử; 4) nguồn sách đã dùng.`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}
