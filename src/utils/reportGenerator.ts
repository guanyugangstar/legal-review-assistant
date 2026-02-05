import { 
  InitialReviewData, 
  FinalReviewData, 
  isInitialReviewData, 
  isFinalReviewData,
  ReviewData 
} from './resultParser';

export function generateMarkdownReport(data: ReviewData): string {
  if (isInitialReviewData(data)) {
    return generateInitialReport(data);
  } else if (isFinalReviewData(data)) {
    return generateFinalReport(data);
  }
  return '';
}

function generateInitialReport(data: InitialReviewData): string {
  const sections: string[] = [];

  // Title
  sections.push('# 合同审查报告');
  sections.push('');

  // Summary
  sections.push('## 1. 审查摘要');
  sections.push(data.summary);
  sections.push('');

  // Issues
  if (data.issues && data.issues.length > 0) {
    sections.push('## 2. 关键风险点');
    
    // Group issues by severity if needed, or just list them
    data.issues.forEach((issue, index) => {
      const severityMap = {
        high: '高风险',
        medium: '中风险',
        low: '低风险'
      };
      const severityText = severityMap[issue.severity] || issue.severity;
      
      sections.push(`### 2.${index + 1} ${issue.title} (${severityText})`);
      sections.push(`- **问题描述**: ${issue.description}`);
      sections.push(`- **条款位置**: ${issue.location}`);
      sections.push(`- **法律依据**: ${issue.legalBasis}`);
      
      // Find related suggestion
      const suggestion = data.suggestions.find(s => s.relatedIssueId === issue.id);
      if (suggestion) {
        sections.push(`- **修改建议**: ${suggestion.content}`);
        if (suggestion.example) {
            sections.push(`  > 参考示例: ${suggestion.example}`);
        }
      }
      sections.push('');
    });
  }

  // General Suggestions (those not linked to specific issues, if any)
  const generalSuggestions = data.suggestions.filter(s => !s.relatedIssueId);
  if (generalSuggestions.length > 0) {
    sections.push('## 3. 其他建议');
    generalSuggestions.forEach((s, index) => {
      sections.push(`### 3.${index + 1} ${s.title}`);
      sections.push(s.content);
      if (s.example) {
        sections.push(`> ${s.example}`);
      }
      sections.push('');
    });
  }

  return sections.join('\n');
}

function generateFinalReport(data: FinalReviewData): string {
  const sections: string[] = [];

  sections.push('# 审查质量评估报告');
  sections.push('');

  // Evaluation Summary
  sections.push('## 1. 质量评估摘要');
  sections.push(data.evaluation.summary);
  sections.push('');
  
  sections.push('### 评分详情');
  sections.push(`- 准确性: ${data.evaluation.accuracy}/5`);
  sections.push(`- 完整性: ${data.evaluation.completeness}/5`);
  sections.push(`- 合规性: ${data.evaluation.compliance}/5`);
  sections.push(`- 合理性: ${data.evaluation.reasonableness}/5`);
  sections.push('');

  // Confirmed Issues
  if (data.confirmedIssues && data.confirmedIssues.length > 0) {
    sections.push('## 2. 已确认问题 (Confirmed)');
    data.confirmedIssues.forEach(issue => {
      sections.push(`- ✅ [ID:${issue.originalIssueId}] ${issue.confirmation}`);
    });
    sections.push('');
  }

  // Corrected Issues
  if (data.correctedIssues && data.correctedIssues.length > 0) {
    sections.push('## 3. 已修正问题 (Corrected)');
    data.correctedIssues.forEach(issue => {
      const ref = issue.originalIssueId ? `[Ref:${issue.originalIssueId}] ` : '';
      sections.push(`- 🛠 ${ref}${issue.correction}`);
      sections.push(`  > 理由: ${issue.reason}`);
    });
    sections.push('');
  }

  // Missed Issues
  if (data.missedIssues && data.missedIssues.length > 0) {
    sections.push('## 4. 遗漏风险 (Missed)');
    data.missedIssues.forEach(issue => {
      sections.push(`- ⚠️ [${issue.severity.toUpperCase()}] ${issue.title}`);
      sections.push(`  - 描述: ${issue.description}`);
      sections.push(`  - 依据: ${issue.legalBasis}`);
    });
    sections.push('');
  }

  return sections.join('\n');
}
