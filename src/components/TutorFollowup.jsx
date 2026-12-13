import { useState } from 'react';
import { generateTutorFollowup } from '../lib/gemini';

export default function TutorFollowup({ lesson, sources, verifiedSources }) {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [choice, setChoice] = useState('');
  const citedSourceIndexes = [...answer.matchAll(/\[S(\d+)\]/g)].map((match) => Number(match[1]) - 1).filter((index, position, all) => index >= 0 && index < verifiedSources.length && all.indexOf(index) === position);
  async function choose(value) {
    if (!verifiedSources.length) return;
    setChoice(value); setAnswer(''); setError(''); setLoading(true);
    try { setAnswer(await generateTutorFollowup({ lesson, sources: verifiedSources, response: value })); }
    catch (reason) { setError(reason.message || 'Chưa thể kết nối gia sư AI.'); }
    finally { setLoading(false); }
  }
  return <section className="understanding-card">
    <div className="understanding-copy"><span className="sparkle">✦</span><div><b>Đến lượt bạn tự đánh giá</b><p>{verifiedSources.length ? 'Gia sư AI chỉ tiếp lời sau khi bạn chọn một phương án.' : 'Gia sư AI đang khóa cho đến khi trích đoạn sách được đối chiếu và xác nhận.'}</p></div></div>
    <div className="understanding-actions"><button disabled={!verifiedSources.length || loading} className={choice === 'understood' ? 'choice understood selected' : 'choice understood'} onClick={() => choose('Đã hiểu bài học. Hãy tạo một câu hỏi vận dụng ngắn và chờ mình trả lời trước khi giải.')}>✓ Đã hiểu</button><button disabled={!verifiedSources.length || loading} className={choice === 'not-understood' ? 'choice not-understood selected' : 'choice not-understood'} onClick={() => choose('Mình chưa hiểu. Hãy giải thích lại bằng một cách gợi mở khác, chia nhỏ từng ý và hỏi mình một câu sau mỗi ý.')}>↗ Chưa hiểu</button></div>
    {loading && <div className="tutor-result loading"><span className="spinner"/> Gia sư đang nghĩ cách giải thích dễ hiểu hơn…</div>}
    {error && <div className="tutor-result tutor-error" role="alert">{error}</div>}
    {answer && <div className="tutor-result"><div className="tutor-title"><span>✦</span> Gia sư EduMind <small>· câu trả lời bổ sung</small></div><p className="tutor-answer">{answer}</p><div className="tutor-citations">{citedSourceIndexes.length ? <>Nguồn được AI dẫn: {citedSourceIndexes.map((index) => { const source = verifiedSources[index]; return <a key={source.chunkId} href={`#source-${source.chunkId}`}>PDF tr. {source.pdfPage ?? '?'}</a>; })}</> : 'AI chưa gắn mã nguồn [S1] trong câu trả lời. Hãy đối chiếu với các đoạn sách đã hiển thị bên dưới.'}</div></div>}
  </section>;
}
