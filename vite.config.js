import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import deepseekHandler from './api/deepseek-ai.js';

const MAX_DEV_REQUEST_BYTES = 4.2 * 1024 * 1024;

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_DEV_REQUEST_BYTES) {
      const error = new Error('Yêu cầu vượt quá giới hạn 4,2 MB.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function createResponseAdapter(response) {
  const adapter = {
    setHeader(name, value) {
      response.setHeader(name, value);
      return adapter;
    },
    status(statusCode) {
      response.statusCode = statusCode;
      return adapter;
    },
    json(body) {
      response.setHeader('Content-Type', 'application/json; charset=utf-8');
      response.end(JSON.stringify(body));
      return adapter;
    },
    end(body) {
      response.end(body);
      return adapter;
    },
  };
  return adapter;
}

function localDeepseekApi() {
  return {
    name: 'edumind-local-deepseek-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/deepseek-ai', async (request, response, next) => {
        try {
          if (request.method === 'POST') request.body = await readJsonBody(request);
          await deepseekHandler(request, createResponseAdapter(response));
        } catch (error) {
          const status = Number(error?.status) || 400;
          response.statusCode = status;
          response.setHeader('Content-Type', 'application/json; charset=utf-8');
          response.end(JSON.stringify({ error: status === 413 ? error.message : 'Yêu cầu gửi lên API không hợp lệ.' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (command === 'serve' && env.DEEPSEEK_API_KEY && !process.env.DEEPSEEK_API_KEY) {
    process.env.DEEPSEEK_API_KEY = env.DEEPSEEK_API_KEY;
  }

  return {
    plugins: [react(), ...(command === 'serve' ? [localDeepseekApi()] : [])],
    server: { host: '0.0.0.0', port: 5173, strictPort: false },
  };
});
