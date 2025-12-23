
export enum IssueSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum IssueCategory {
  SECURITY = 'SECURITY',
  PERFORMANCE = 'PERFORMANCE',
  STYLE = 'STYLE',
  MAINTAINABILITY = 'MAINTAINABILITY',
  BUG = 'BUG'
}

export interface CodeIssue {
  id: string;
  file: string;
  line: number;
  severity: IssueSeverity;
  category: IssueCategory;
  description: string;
  suggestion: string;
  codeSnippet: string;
}

export interface RepoFile {
  name: string;
  path: string;
  type: 'file' | 'dir';
  content?: string;
  download_url?: string;
}

export interface AnalysisSummary {
  totalIssues: number;
  severityCounts: Record<IssueSeverity, number>;
  categoryCounts: Record<IssueCategory, number>;
  topOffendingFiles: string[];
}
