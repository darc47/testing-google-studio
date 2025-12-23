
import React from 'react';
import { CodeIssue, IssueSeverity } from '../types';

interface IssueCardProps {
  issue: CodeIssue;
}

const severityColors: Record<IssueSeverity, string> = {
  [IssueSeverity.LOW]: 'bg-blue-900/30 text-blue-400 border-blue-500/30',
  [IssueSeverity.MEDIUM]: 'bg-yellow-900/30 text-yellow-400 border-yellow-500/30',
  [IssueSeverity.HIGH]: 'bg-orange-900/30 text-orange-400 border-orange-500/30',
  [IssueSeverity.CRITICAL]: 'bg-red-900/30 text-red-400 border-red-500/30',
};

const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  return (
    <div className={`p-4 rounded-xl border-l-4 ${severityColors[issue.severity]} bg-slate-800/50 backdrop-blur-sm shadow-lg mb-4`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="opacity-70 text-sm font-mono">[{issue.category}]</span>
          {issue.file} <span className="text-slate-500 font-normal">Line {issue.line}</span>
        </h3>
        <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${severityColors[issue.severity]} border`}>
          {issue.severity}
        </span>
      </div>
      
      <p className="text-slate-300 mb-4">{issue.description}</p>
      
      <div className="bg-slate-900 rounded-lg p-3 mb-4 code-font text-sm overflow-x-auto border border-slate-700">
        <pre className="text-pink-400"><code>{issue.codeSnippet}</code></pre>
      </div>
      
      <div className="bg-emerald-900/20 border border-emerald-500/20 p-3 rounded-lg">
        <h4 className="text-emerald-400 text-sm font-bold mb-1 flex items-center gap-1">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg>
          Suggested Fix
        </h4>
        <p className="text-emerald-100/80 text-sm">{issue.suggestion}</p>
      </div>
    </div>
  );
};

export default IssueCard;
