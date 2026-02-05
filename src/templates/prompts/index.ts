import contractInitial from './contract-initial.md?raw';
import contractFinal from './contract-final.md?raw';
import policyInitial from './policy-initial.md?raw';
import policyFinal from './policy-final.md?raw';

// 模板映射
export const templates = {
  contract: {
    initial: contractInitial,
    final: contractFinal,
  },
  policy: {
    initial: policyInitial,
    final: policyFinal,
  },
} as const;

/**
 * 构建消息数组
 * @param template 提示词模板（作为 system message）
 * @param userContent 用户内容（作为 user message）
 * @param userRole 用户角色（可选，附加到 system message）
 * @returns 消息数组
 */
export function buildMessages(
  template: string,
  userContent: string,
  userRole?: string
): Array<{ role: 'system' | 'user'; content: string }> {
  // 如果有用户角色，在模板末尾附加说明
  const systemContent = userRole 
    ? `${template}\n\n## 用户角色信息\n${userRole}` 
    : template;
  
  return [
    { role: 'system', content: systemContent },
    { role: 'user', content: userContent },
  ];
}
