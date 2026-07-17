import React, { useState, useMemo } from 'react';

/**
 * Workspace Component
 * 
 * @param {Object} props
 * @param {string} props.codeContent - The raw source code being analyzed
 * @param {string} props.selectedLanguage - Target programming language
 * @param {Array} props.diagnostics - Array of linting issues from useLinter:
 *   [{ message, severity, line, ruleId, category, recommendation }]
 */
export default function Workspace({ 
  codeContent = "", 
  selectedLanguage = "js", 
  diagnostics = [],
  aiSummary = null
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [hoveredLine, setHoveredLine] = useState(null);

  // 1. Group diagnostics dynamically from the hook data
  const groupedDiagnostics = useMemo(() => {
    const groups = {
      errors: [],
      warnings: [],
      info: []
    };

    diagnostics.forEach((issue) => {
      const severity = (issue.severity || 'warning').toLowerCase();
      
      if (severity === 'error' || issue.category?.toLowerCase().includes('syntax') || issue.category?.toLowerCase().includes('bug')) {
        groups.errors.push(issue);
      } else if (severity === 'warning' || issue.category?.toLowerCase().includes('security') || issue.category?.toLowerCase().includes('smell') || issue.category?.toLowerCase().includes('perf')) {
        groups.warnings.push(issue);
      } else {
        groups.info.push(issue);
      }
    });

    return groups;
  }, [diagnostics]);

  // Determine what issues to show based on the active tab
  const activeIssuesList = useMemo(() => {
    if (activeTab === 'errors') return groupedDiagnostics.errors;
    if (activeTab === 'warnings') return groupedDiagnostics.warnings;
    if (activeTab === 'info') return groupedDiagnostics.info;
    return diagnostics; // 'all' tab
  }, [activeTab, diagnostics, groupedDiagnostics]);

  // Extract lines of active issues to highlight them in the editor panel
  const issueLines = useMemo(() => {
    return diagnostics.map(d => Number(d.line || d.loc?.start?.line)).filter(Boolean);
  }, [diagnostics]);

  return (
    <section id="workspace" className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest font-mono">
          // Review Workspace
        </h2>
        <span className="text-xs text-zinc-500 font-mono">
          Active Target: {selectedLanguage === 'ts' ? 'source_code.ts' : 'source_code.js'}
        </span>
      </div>

      {/* Split Pane layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Pane: Code Editor view */}
        <div className="lg:col-span-7 bg-black border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="bg-zinc-900/60 border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${diagnostics.length > 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span className="text-xs font-mono text-zinc-400">
                source_code.{selectedLanguage === 'ts' ? 'ts' : 'js'}
              </span>
            </div>
            <span className="text-[10px] text-zinc-600 font-mono">UTF-8 • Read Only</span>
          </div>

          <div className="overflow-x-auto text-xs font-mono leading-relaxed p-4 bg-zinc-950 flex select-none">
            {/* Line Numbers */}
            <div className="text-zinc-600 text-right pr-4 border-r border-zinc-900 select-none space-y-0.5">
              {codeContent.split('\n').map((_, index) => (
                <div key={index} className="h-5 w-5">
                  {index + 1}
                </div>
              ))}
            </div>

            {/* Highlightable Code Lines */}
            <div className="flex-1 pl-4 space-y-0.5 text-zinc-300">
              {codeContent.split('\n').map((line, idx) => {
                const lineNum = idx + 1;
                const isIssueLine = issueLines.includes(lineNum);
                const isCurrentlyHovered = hoveredLine === lineNum;
                
                return (
                  <div 
                    key={idx} 
                    className={`h-5 transition-all duration-150 px-1 rounded ${
                      isCurrentlyHovered 
                        ? 'bg-amber-500/20 text-amber-200 border-l-2 border-amber-500 -ml-[2px]' 
                        : isIssueLine
                        ? 'bg-rose-500/5 text-zinc-300 border-l-2 border-rose-950/80 -ml-[2px] hover:bg-rose-500/10'
                        : 'hover:bg-zinc-900/40'
                    }`}
                  >
                    {line || ' '}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Pane: AI Feedback Hub */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* AI Summary Panel */}
          {aiSummary && (
            <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-xl p-4 space-y-3.5 shadow-[inset_0_1px_20px_rgba(79,70,229,0.02)]">
              <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-xs uppercase tracking-wider font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                AI Analysis Summary
              </div>
              <div className="space-y-2.5 text-xs text-zinc-300">
                <div>
                  <span className="font-mono text-zinc-500 block uppercase text-[10px] tracking-wide font-semibold">// Explanation</span>
                  <p className="mt-1 leading-relaxed font-sans">{aiSummary.explanation}</p>
                </div>
                <div>
                  <span className="font-mono text-zinc-500 block uppercase text-[10px] tracking-wide font-semibold">// Complexity</span>
                  <p className="mt-1 font-mono text-indigo-300 font-medium">{aiSummary.complexity}</p>
                </div>
              </div>
            </div>
          )}

          {/* Feedback Filter Tabs */}
          <div className="bg-zinc-900/40 border border-zinc-900 p-1.5 rounded-xl flex gap-1">
            {[
              { id: 'all', label: 'All Issues', count: diagnostics.length, color: 'text-zinc-400' },
              { id: 'errors', label: 'Errors', count: groupedDiagnostics.errors.length, color: 'text-rose-500' },
              { id: 'warnings', label: 'Warnings', count: groupedDiagnostics.warnings.length, color: 'text-amber-500' },
              { id: 'info', label: 'Info', count: groupedDiagnostics.info.length, color: 'text-sky-500' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-1 rounded-lg text-xs font-mono font-medium transition-all flex flex-col items-center justify-center gap-1 ${
                  activeTab === tab.id
                    ? 'bg-zinc-900 border border-zinc-800 text-white shadow'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/60 border border-zinc-800/80 ${tab.color}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Issue Cards Stack */}
          <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
            {activeIssuesList.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center">
                <p className="text-sm text-zinc-500 font-mono">✨ No issues found in this category.</p>
              </div>
            ) : (
              activeIssuesList.map((issue, index) => {
                const issueLineNum = Number(issue.line || issue.loc?.start?.line);
                const severityLower = (issue.severity || '').toLowerCase();
                const isError = severityLower === 'error';
                const isWarning = severityLower === 'warning';
                
                let borderClass = 'border-zinc-800/80 hover:border-zinc-700 shadow-sm';
                let tagClass = 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
                let fixTitleColor = 'text-zinc-400';
                
                if (isError) {
                  borderClass = 'border-rose-950/40 hover:border-rose-900/80 shadow-[inset_0_1px_20px_rgba(244,63,94,0.02)]';
                  tagClass = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
                  fixTitleColor = 'text-rose-400';
                } else if (isWarning || severityLower === 'warn') {
                  borderClass = 'border-amber-950/40 hover:border-amber-900/80 shadow-[inset_0_1px_20px_rgba(245,158,11,0.02)]';
                  tagClass = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                  fixTitleColor = 'text-amber-400';
                } else if (severityLower === 'info' || severityLower === 'low') {
                  borderClass = 'border-sky-950/40 hover:border-sky-900/80 shadow-[inset_0_1px_20px_rgba(14,165,233,0.02)]';
                  tagClass = 'bg-sky-500/10 text-sky-400 border-sky-500/20';
                  fixTitleColor = 'text-sky-400';
                }
                
                return (
                  <div 
                    key={index}
                    onMouseEnter={() => issueLineNum && setHoveredLine(issueLineNum)}
                    onMouseLeave={() => setHoveredLine(null)}
                    className={`group bg-zinc-950 p-4 rounded-xl transition-all duration-200 cursor-pointer border ${borderClass}`}
                  >
                    {/* Card Metadata Header */}
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[10px] font-mono tracking-widest px-2 py-0.5 rounded uppercase font-semibold border ${tagClass}`}>
                        {issue.category || issue.severity || "LINTER ISSUE"}
                      </span>
                      {issueLineNum && (
                        <span className="text-[10px] font-mono text-zinc-500">
                          Line: {issueLineNum}
                        </span>
                      )}
                    </div>

                    {/* Issue Rule Identifier & Message */}
                    <h3 className="text-sm font-semibold text-zinc-100 mt-3 group-hover:text-indigo-400 transition-colors">
                      {issue.ruleId || "AI Analysis"}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      {issue.message}
                    </p>

                    {/* Dynamic Fix/Recommendation Panel */}
                    <div className="bg-black/60 border border-zinc-900 p-3 rounded-lg mt-3">
                      <p className={`text-[11px] font-mono font-semibold ${fixTitleColor}`}>
                        // Recommended Fix:
                      </p>
                      <p className="text-xs text-zinc-300 mt-1 font-sans whitespace-pre-wrap">
                        {issue.recommendation || `Inspect line ${issueLineNum} for potential runtime errors or check rules matching "${issue.ruleId}".`}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </section>
  );
}