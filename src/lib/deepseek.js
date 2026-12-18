export const vercelDeepseekEnabled = import.meta.env.VITE_AI_PROVIDER === 'vercel';

async function callVercelTutor(method, body) {
  let response;
  try {
    response = await fetch('/api/deepseek-ai', {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
    });
  } catch {
    throw new Error('Không tới được API /api/deepseek-ai trên Vercel. Hãy kiểm tra trang đã được deploy cùng thư mục api chưa.');
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 404) throw new Error('Vercel chưa deploy API /api/deepseek-ai. Hãy deploy lại project có thư mục api.');
    throw new Error(result.error || `API Gia sư AI trả lỗi ${response.status}.`);
  }
  return result;
}

async function fileAsBase64(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  const chunkSize = 0x8000;
  for (let start = 0; start < bytes.length; start += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(start, start + chunkSize));
  }
  return btoa(binary);
}

function explainFunctionError(error) {
  const status = Number(error?.context?.status || 0);
  if (status === 404) {
    return 'Supabase không tìm thấy Edge Function deepseek-ai (404). Hãy deploy function vào đúng project Supabase đang dùng.';
  }
  if (status === 401 || status === 403) {
    return 'Phiên đăng nhập chưa được Edge Function chấp nhận. Hãy đăng nhập lại và kiểm tra cấu hình xác thực Supabase.';
  }
  if (status === 503) {
    return 'Edge Function đã chạy nhưng DeepSeek chưa sẵn sàng. Kiểm tra secret DEEPSEEK_API_KEY và trạng thái API DeepSeek.';
  }
  if (status >= 500) {
    return `Edge Function đã nhận yêu cầu nhưng dịch vụ phía máy chủ trả lỗi ${status}. Kiểm tra log function và cấu hình khóa DeepSeek.`;
  }
  if (/Failed to send a request to the Edge Function/i.test(error?.message || '')) {
    return 'Trình duyệt không tới được Edge Function deepseek-ai. Kiểm tra function đã deploy vào đúng project Supabase, rồi kiểm tra mạng và CORS.';
  }
  return error?.message || 'Không kết nối được DeepSeek.';
}

export async function checkDeepseekConnection(supabaseClient) {
  if (vercelDeepseekEnabled) {
    const result = await callVercelTutor('GET');
    if (!result.connected) throw new Error('DeepSeek chưa xác nhận kết nối hoạt động.');
    return true;
  }

  if (!supabaseClient) throw new Error('Đăng nhập tài khoản để dùng DeepSeek trực tuyến.');
  const { data, error } = await supabaseClient.functions.invoke('deepseek-ai', { method: 'GET' });
  if (error) throw new Error(explainFunctionError(error));
  if (!data?.connected) throw new Error('DeepSeek chưa xác nhận kết nối hoạt động.');
  return true;
}

export async function requestDeepseekChat(supabaseClient, { prompt, mode, history = [], context = {}, files = [] }) {
  if (vercelDeepseekEnabled) {
    const encodedFiles = await Promise.all(files.map(async (file) => ({
      name: file.name,
      size: file.size,
      type: file.type,
      dataBase64: await fileAsBase64(file),
    })));
    const data = await callVercelTutor('POST', {
      prompt,
      mode,
      history: history.slice(-16),
      context,
      files: encodedFiles,
    });
    if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('DeepSeek chưa trả lời được yêu cầu này.');
    return {
      text: data.answer.trim(),
      uploadedFiles: Array.isArray(data.uploadedFiles) ? data.uploadedFiles : [],
    };
  }

  if (!supabaseClient) throw new Error('Đăng nhập tài khoản để dùng DeepSeek trực tuyến.');
  const body = new FormData();
  body.append('prompt', String(prompt || ''));
  body.append('mode', String(mode || 'socratic'));
  body.append('history', JSON.stringify(history.slice(-16)));
  body.append('context', JSON.stringify(context));
  files.forEach((file) => body.append('files', file, file.name));

  const { data, error } = await supabaseClient.functions.invoke('deepseek-ai', { body });
  if (error) throw new Error(explainFunctionError(error));
  if (!data || typeof data.answer !== 'string' || !data.answer.trim()) {
    throw new Error('DeepSeek chưa trả lời được yêu cầu này.');
  }
  return {
    text: data.answer.trim(),
    uploadedFiles: Array.isArray(data.uploadedFiles) ? data.uploadedFiles : [],
  };
}
