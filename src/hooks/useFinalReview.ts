import { useMutation } from '@tanstack/react-query';
import { generateStream } from '@/services/llm';
import { templates, buildMessages } from '@/templates/prompts';
import type { ModelConfig, ReviewType, UserRole } from '@/types';

interface UseFinalReviewOptions {
  config: ModelConfig;
  reviewType: ReviewType;
  userRole?: UserRole;
}

export function useFinalReview() {
  return useMutation({
    mutationFn: async ({
      parsedContent,
      initialResult,
      knowledgeContext,
      options,
      onChunk,
    }: {
      parsedContent: string;
      initialResult: string;
      knowledgeContext?: string;
      options: UseFinalReviewOptions;
      onChunk?: (chunk: string) => void;
    }): Promise<string> => {
      // 获取对应的模板
      const template =
        options.reviewType === 'contract' ? templates.contract.final : templates.policy.final;

      const userRoleInfo = options.userRole
        ? `用户角色：${
            options.userRole === 'party-a'
              ? '甲方'
              : options.userRole === 'party-b'
                ? '乙方'
                : '丙方'
          }`
        : undefined;

      let userContent = `## 被审查文档（解析文本）\n\n${parsedContent}\n\n## 初审意见\n\n${initialResult}`;

      if (knowledgeContext) {
        userContent += `\n\n## 相关补充的当地或者本行业法律依据/参考资料\n\n${knowledgeContext}`;
      }

      // 构建消息：模板 → system，文档 + 初审意见 → user
      const messages = buildMessages(template, userContent, userRoleInfo);

      let result = '';
      const stream = await generateStream(messages, options.config, onChunk);

      for await (const chunk of stream) {
        result += chunk;
      }

      return result;
    },
  });
}
