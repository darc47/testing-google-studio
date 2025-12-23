
import React, { useState, useCallback, useEffect } from 'react';
import { fetchRepoContents, fetchFileContent } from './services/githubService';
import { analyzeCode } from './services/geminiService';
import { RepoFile, CodeIssue } from './types';
import IssueCard from './components/IssueCard';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [files, setFiles] = useState<RepoFile[]>([]);
  const [issues, setIssues] = useState<CodeIssue[]>([]);
  const [analyzedCount, setAnalyzedCount] = useState(0);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl) return;

    setLoading(true);
    setIssues([]);
    setAnalyzedCount(0);
    setStatus('Fetching repository structure...');
    
    try {
      // 1. Fetch files
      const repoFiles = await fetchRepoContents(repoUrl);
      
      // Filter for source code files (extensible)
      const codeFiles = repoFiles.filter(f => 
        f.type === 'file' && 
        /\.(js|ts|tsx|jsx|py|go|java|cpp|c|rs|php|rb)$/.test(f.name)
      ).slice(0, 10); // Limit to 10 files for demo safety
      
      setFiles(codeFiles);
      
      if (codeFiles.length === 0) {
        setStatus('No supported code files found in the root directory.');
        setLoading(false);
        return;
      }

      setStatus(`Found ${codeFiles.length} files. Starting AI analysis...`);

      // 2. Analyze files sequentially
      const allIssues: CodeIssue[] = [];
      for (const file of codeFiles) {
        if (!file.download_url) continue;
        
        setStatus(`Analyzing ${file.name}...`);
        const content = await fetchFileContent(file.download_url);
        const fileIssues = await analyzeCode(file.name, content);
        
        allIssues.push(...fileIssues);
        setIssues(prev => [...prev, ...fileIssues]);
        setAnalyzedCount(prev => prev + 1);
      }

      setStatus('Analysis complete.');
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight">CodeGuard <span className="text-indigo-400">AI</span></h1>
          </div>
          <div className="hidden md:flex gap-4 text-sm font-medium text-slate-400">
            <a href="#" className="hover:text-white transition-colors">Analyzer</a>
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
            <a href="#" className="hover:text-white transition-colors">Community</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero & Input Section */}
        <section className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Secure Your Codebase with Gemini 3
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10">
            Automatically detect security flaws, performance bottlenecks, and style issues in public repositories. Get actionable fixes powered by advanced AI.
          </p>
          
          <form onSubmit={handleAnalyze} className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="https://github.com/facebook/react"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="block w-full pl-11 pr-4 py-4 bg-slate-900 border border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600 text-slate-200"
              />
            </div>
            <button
              disabled={loading || !repoUrl}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:cursor-not-allowed text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 min-w-[160px]"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : 'Analyze Repo'}
            </button>
          </form>
          
          {status && (
            <p className={`mt-4 text-sm font-medium ${loading ? 'text-indigo-400 animate-pulse' : 'text-slate-500'}`}>
              {status}
            </p>
          )}
        </section>

        {/* Results Section */}
        {issues.length > 0 && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Stats Dashboard */}
            <Dashboard issues={issues} />

            {/* Detailed Issues List */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold flex items-center gap-3">
                  Analysis Details
                  <span className="bg-slate-800 text-slate-400 text-sm px-3 py-1 rounded-full font-mono">
                    {issues.length} Findings
                  </span>
                </h3>
                <div className="text-sm text-slate-500">
                  Scanned {analyzedCount} source files
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {issues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && issues.length === 0 && !status.includes('Error') && (
          <div className="mt-20 flex flex-col items-center justify-center opacity-40">
            <svg className="w-24 h-24 text-slate-700 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-xl">Enter a GitHub repository URL to start analysis</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 mt-20 py-12 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-slate-500 text-sm">
            © 2024 CodeGuard AI. Built with Gemini 3 for robust security analysis.
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-slate-500 hover:text-white transition-colors">Twitter</a>
            <a href="#" className="text-slate-500 hover:text-white transition-colors">GitHub</a>
            <a href="#" className="text-slate-500 hover:text-white transition-colors">API Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
