import { createClient } from '@supabase/supabase-js';
import { supabaseKey, supabaseUrl, supabaseConfigured } from './supabaseConfig.js';

export { supabaseConfigured };
export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  })
  : null;

export async function loadStudentProgress(userId) {
  if (!supabase || !userId) throw new Error('Đăng nhập Google chưa được cấu hình.');
  const { data, error } = await supabase
    .from('student_progress')
    .select('progress')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data?.progress ?? null;
}

export async function saveStudentProgress(userId, progress) {
  if (!supabase || !userId) throw new Error('Đăng nhập Google chưa được cấu hình.');
  const { error } = await supabase
    .from('student_progress')
    .upsert({ user_id: userId, progress, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) throw error;
}

