import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '../.env.local');
let apiKey = process.env.VITE_QWEN_API_KEY;
let baseUrl = process.env.VITE_QWEN_BASE_URL;

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const keyMatch = envContent.match(/^\s*VITE_QWEN_API_KEY\s*=\s*(.+)\s*$/m);
  if (keyMatch) {
    apiKey = keyMatch[1].trim().replace(/^['"]|['"]$/g, '');
  }
  const baseUrlMatch = envContent.match(/^\s*VITE_QWEN_BASE_URL\s*=\s*(.+)\s*$/m);
  if (baseUrlMatch) {
    baseUrl = baseUrlMatch[1].trim().replace(/^['"]|['"]$/g, '');
  }
}

if (!apiKey) {
  console.error('Error: VITE_QWEN_API_KEY not found in .env.local or environment variables');
  process.exit(1);
}

const API_CONFIG = {
  BASE_URL: baseUrl || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  ENDPOINT: '/chat/completions',
  API_KEY: apiKey,
};

async function testQwenThinking() {
  console.log('Testing Qwen Thinking Mode...');
  console.log('Model: qwen3-max-2026-01-23');
  console.log('Enable Thinking: true');

  const messages = [
    { role: 'user', content: 'Give me a short introduction to large language model.' },
  ];

  const requestBody = {
    model: 'qwen3-max-2026-01-23',
    messages,
    stream: true,
    enable_thinking: true,
  };

  console.log('Request Body:', JSON.stringify(requestBody, null, 2));

  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINT}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_CONFIG.API_KEY}`,
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    if (!response.body) {
      throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let hasReasoning = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine.startsWith('data: ')) continue;

        const data = trimmedLine.slice(6);
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices[0]?.delta;

          if (delta?.reasoning_content) {
            process.stdout.write(`[Thinking] ${delta.reasoning_content}`);
            hasReasoning = true;
          } else if (delta?.content) {
            process.stdout.write(delta.content);
          }
        } catch (e) {
          console.error('Error parsing JSON:', e);
        }
      }
    }

    console.log('\n\nTest completed.');
    if (hasReasoning) {
      console.log('✅ SUCCESS: Reasoning content received.');
    } else {
      console.error('❌ FAILURE: No reasoning content received.');
    }
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testQwenThinking();
