import { generateStream as deepseekGenerateStream } from './deepseek';
import { generateStream as qwenGenerateStream } from './qwen';
import type { Message, GenerationParameters, StreamChunkHandler } from '@/types/llm';

export const generateStream = async (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler,
): Promise<AsyncIterable<string>> => {
  if (parameters.provider === 'qwen') {
    return qwenGenerateStream(messages, parameters, onChunk);
  }
  return deepseekGenerateStream(messages, parameters, onChunk);
};

export { LLMServiceError } from '@/types/llm';
