import { useMutation } from '@tanstack/react-query';
import { generateStream } from '@/services/llm';
import { templates, buildMessages } from '@/templates/prompts';
import type { ModelConfig, ReviewType } from '@/types';

interface UseFinalReviewOptions {
  config: ModelConfig;
  reviewType: ReviewType;
}

export function useFinalReview() {
  return useMutation({
    mutationFn: async ({
      initialResult,
      options,
      onChunk,
    }: {
      initialResult: string;
      options: UseFinalReviewOptions;
      onChunk?: (chunk: string) => void;
    }): Promise<string> => {
      // 获取对应的模板
      const template =
        options.reviewType === 'contract' ? templates.contract.final : templates.policy.final;

      // 构建消息：模板 → system，初审结果 → user
      const messages = buildMessages(template, initialResult);

      let result = '';
      const stream = await generateStream(messages, options.config, onChunk);

      for await (const chunk of stream) {
        result += chunk;
      }

      return result;
    },
  });
}
