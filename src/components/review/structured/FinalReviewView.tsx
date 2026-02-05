import React from 'react';
import { FinalReviewData, ConfirmedIssue, CorrectedIssue, MissedIssue } from '@/utils/resultParser';
import { Card } from '@/components/common/Card';

interface FinalReviewViewProps {
  data: FinalReviewData;
}

export const FinalReviewView: React.FC<FinalReviewViewProps> = ({ data }) => {
  return (
    <div className="space-y-6">
      {/* Evaluation Dashboard */}
      <Card title="初审质量评估" className="border-t-4 border-t-indigo-500">
        <div className="mb-6">
          <p className="text-gray-700">{data.evaluation.summary}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <ScoreItem label="准确性" score={data.evaluation.accuracy} color="bg-blue-500" />
          <ScoreItem label="完整性" score={data.evaluation.completeness} color="bg-green-500" />
          <ScoreItem label="合规性" score={data.evaluation.compliance} color="bg-purple-500" />
          <ScoreItem label="合理性" score={data.evaluation.reasonableness} color="bg-orange-500" />
        </div>
      </Card>

      {/* Comparison Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ConfirmedIssueColumn title="✅ 已确认问题" items={data.confirmedIssues} />
        <CorrectedIssueColumn title="🛠 已修正问题" items={data.correctedIssues} />
        <MissedIssueColumn title="⚠️ 遗漏风险" items={data.missedIssues} />
      </div>
    </div>
  );
};

const ScoreItem: React.FC<{ label: string; score: number; color: string }> = ({
  label,
  score,
  color,
}) => (
  <div>
    <div className="flex justify-between text-sm font-medium mb-2">
      <span className="text-gray-600">{label}</span>
      <span className="text-gray-900">{score} / 5</span>
    </div>
    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
      <div
        className={`h-2.5 rounded-full ${color} transition-all duration-1000 ease-out`}
        style={{ width: `${(score / 5) * 100}%` }}
      />
    </div>
  </div>
);

const ColumnContainer: React.FC<{
  title: string;
  count: number;
  type: 'success' | 'warning' | 'danger';
  children: React.ReactNode;
}> = ({ title, count, type, children }) => {
  const styles = {
    success: { border: 'border-t-emerald-500', header: 'text-emerald-700', bg: 'bg-emerald-50' },
    warning: { border: 'border-t-amber-500', header: 'text-amber-700', bg: 'bg-amber-50' },
    danger: { border: 'border-t-rose-500', header: 'text-rose-700', bg: 'bg-rose-50' },
  };

  const style = styles[type];

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-200 border-t-4 ${style.border} flex flex-col h-full`}
    >
      <div
        className={`px-4 py-3 border-b border-gray-100 ${style.bg} rounded-t-sm flex justify-between items-center`}
      >
        <h4 className={`font-bold ${style.header}`}>{title}</h4>
        <span className="bg-white px-2 py-0.5 rounded-full text-xs font-bold shadow-sm text-gray-600">
          {count}
        </span>
      </div>
      <div className="p-4 flex-1">
        {count > 0 ? (
          <ul className="space-y-3">{children}</ul>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400 text-sm italic py-4">
            无相关记录
          </div>
        )}
      </div>
    </div>
  );
};

const ConfirmedIssueColumn: React.FC<{ title: string; items: ConfirmedIssue[] }> = ({
  title,
  items,
}) => (
  <ColumnContainer title={title} count={items.length} type="success">
    {items.map((item, idx) => (
      <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
        <div className="flex-1">
          <p className="font-medium text-gray-900 text-xs mb-0.5 opacity-70">
            ID: {item.originalIssueId}
          </p>
          <p className="leading-relaxed">{item.confirmation}</p>
        </div>
      </li>
    ))}
  </ColumnContainer>
);

const CorrectedIssueColumn: React.FC<{ title: string; items: CorrectedIssue[] }> = ({
  title,
  items,
}) => (
  <ColumnContainer title={title} count={items.length} type="warning">
    {items.map((item, idx) => (
      <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
        <div className="flex-1">
          {item.originalIssueId && (
            <p className="font-medium text-gray-900 text-xs mb-0.5 opacity-70">
              Ref: {item.originalIssueId}
            </p>
          )}
          <p className="leading-relaxed mb-1">{item.correction}</p>
          <p className="text-xs text-gray-500 bg-gray-50 p-1.5 rounded border border-gray-100 italic">
            理由: {item.reason}
          </p>
        </div>
      </li>
    ))}
  </ColumnContainer>
);

const MissedIssueColumn: React.FC<{ title: string; items: MissedIssue[] }> = ({ title, items }) => (
  <ColumnContainer title={title} count={items.length} type="danger">
    {items.map((item, idx) => (
      <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide 
              ${
                item.severity === 'high'
                  ? 'bg-red-100 text-red-700'
                  : item.severity === 'medium'
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-blue-100 text-blue-700'
              }`}
            >
              {item.severity}
            </span>
            <p className="font-semibold text-gray-900">{item.title}</p>
          </div>
          <p className="leading-relaxed mb-1 text-xs">{item.description}</p>
          <p className="text-[10px] text-gray-400">依据: {item.legalBasis}</p>
        </div>
      </li>
    ))}
  </ColumnContainer>
);
