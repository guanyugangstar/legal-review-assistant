import { GenerationParameters } from '@/types/core';
import { generateStream as deepseekGenerateStream } from './deepseek';
import { generateStream as qwenGenerateStream } from './qwen';

export const generateStream = async (
  messages: Array<{ role: string; content: string }>,
  parameters: GenerationParameters,
  onChunk?: (chunk: string) => void
): Promise<AsyncIterable<string>> => {
  const provider = parameters.provider || 'deepseek';

  if (provider === 'qwen') {
    return qwenGenerateStream(messages, parameters, onChunk);
  }

  return deepseekGenerateStream(messages, parameters, onChunk);
};
