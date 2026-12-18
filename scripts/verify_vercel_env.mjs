const requiredVariables = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_PUBLISHABLE_KEY',
  'DEEPSEEK_API_KEY',
];

const missingVariables = requiredVariables.filter((name) => !String(process.env[name] || '').trim());
const errors = [];

if (process.env.VITE_AI_PROVIDER !== 'vercel') {
  errors.push('VITE_AI_PROVIDER must be set to vercel');
}

if (missingVariables.length) {
  errors.push(`Missing required variables: ${missingVariables.join(', ')}`);
}

try {
  const supabaseUrl = new URL(String(process.env.VITE_SUPABASE_URL || ''));
  if (supabaseUrl.protocol !== 'https:') errors.push('VITE_SUPABASE_URL must use HTTPS');
} catch {
  if (!missingVariables.includes('VITE_SUPABASE_URL')) errors.push('VITE_SUPABASE_URL must be a valid URL');
}

if (String(process.env.VITE_DEEPSEEK_API_KEY || '').trim()) {
  errors.push('Remove VITE_DEEPSEEK_API_KEY; DeepSeek credentials must stay server-side');
}

const supabaseKey = String(process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();
if (supabaseKey.startsWith('sb_secret_')) {
  errors.push('VITE_SUPABASE_PUBLISHABLE_KEY contains a Supabase secret key; use a publishable/anon key');
} else if (supabaseKey.split('.').length === 3) {
  try {
    const payload = JSON.parse(Buffer.from(supabaseKey.split('.')[1], 'base64url').toString('utf8'));
    if (payload.role === 'service_role') {
      errors.push('VITE_SUPABASE_PUBLISHABLE_KEY contains a service_role key; use a publishable/anon key');
    }
  } catch {
    // Opaque publishable keys are not JWTs; a malformed JWT will be rejected by Supabase at runtime.
  }
}

if (errors.length) {
  console.error('Vercel deployment configuration is incomplete:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Vercel deployment environment is configured. Secret values were not printed.');
