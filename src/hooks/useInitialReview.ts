import { useMutation } from '@tanstack/react-query';
import { generateStream } from '@/services/llm';
import { templates, buildMessages } from '@/templates/prompts';
import type { ModelConfig, ReviewType, UserRole } from '@/types';

interface UseInitialReviewOptions {
  config: ModelConfig;
  reviewType: ReviewType;
  userRole?: UserRole;
}

export function useInitialReview() {
  return useMutation({
    mutationFn: async ({
      content,
      knowledgeContext,
      options,
      onChunk,
    }: {
      content: string;
      knowledgeContext?: string;
      options: UseInitialReviewOptions;
      onChunk?: (chunk: string) => void;
    }): Promise<string> => {
      // 获取对应的模板
      const template =
        options.reviewType === 'contract' ? templates.contract.initial : templates.policy.initial;

      // 构建用户角色说明
      const userRoleInfo = options.userRole
        ? `用户角色：${
            options.userRole === 'party-a'
              ? '甲方'
              : options.userRole === 'party-b'
                ? '乙方'
                : '丙方'
          }`
        : undefined;

      // 如果有知识库上下文，附加到 content
      let finalContent = content;
      if (knowledgeContext) {
        finalContent += `\n\n## 相关补充的当地或者本行业法律依据/参考资料\n\n${knowledgeContext}`;
      }

      // 构建消息：模板 → system，用户内容 → user
      const messages = buildMessages(template, finalContent, userRoleInfo);

      let result = '';
      const stream = await generateStream(messages, options.config, onChunk);

      for await (const chunk of stream) {
        result += chunk;
      }

      return result;
    },
  });
}
