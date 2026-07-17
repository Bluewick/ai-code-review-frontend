import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/authContext";
import { ArrowUpRightIcon, Trash2 } from "lucide-react";

export default function History({setCodeContent, setSelectedLanguage, setAiReviewData, setCurrentNav}) {
  const { token } = useAuth();
  const [reviewHistory, setReviewHistory] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reviewUrl = `${import.meta.env.VITE_API_URL}/api/review`;

const handleGetHistory = async () => {
  try {
    setLoading(true);
    const response = await fetch(reviewUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch review history");
    }

    // FIX: Create a shallow copy using [...] before reversing to protect result.data
    const originalData = result?.data || [];
    const reversedData = [...originalData].reverse();

    setReviewHistory(reversedData);

    // Now originalData[0] safely remains the absolute newest item from your backend API
    if (reversedData.length > 0) {
      setSelectedReview(reversedData[0]); 
    } else {
      setSelectedReview(null); // Clear selection if history is completely empty
    }
  } catch (err) {
    console.error(err);
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    if (token) {
      handleGetHistory();
    }
  }, [token]);

  // Helper to format timestamps nicely
  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Helper to count issues by severity
  const getSeverityCounts = (issues = []) => {
    return issues.reduce(
      (acc, issue) => {
        const sev = issue.severity?.toLowerCase();
        if (acc[sev] !== undefined) {
          acc[sev]++;
        } else {
          acc.low++; // fallback
        }
        return acc;
      },
      { high: 0, medium: 0, low: 0 }
    );
  };

  const handleOpen = () => {
    setCodeContent(selectedReview?.code);
    setSelectedLanguage(selectedReview?.language);
    setAiReviewData(selectedReview?.ai_review);
    setCurrentNav('dashboard');
  }

 const handleDelete = async () => {
  if (!selectedReview?.id) return; // Guard clause against missing selections

  setLoading(true);
  
  try {
    const response = await fetch(`${reviewUrl}/${selectedReview.id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to delete review");
    }
    setLoading(false);
    // Clear selection immediately before refetching to avoid stale visual state
    setSelectedReview(null);
    handleGetHistory();

  } catch (err) {
    console.error(err);
    setLoading(false);
    setError(err.message);
  }
};

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-zinc-500">Retrieving historical analyses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 min-h-screen bg-zinc-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-zinc-900 border border-red-500/20 rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-zinc-200 font-semibold mb-2">Error Loading History</h3>
          <p className="text-xs text-zinc-400 font-mono mb-4">{error}</p>
          <button
            onClick={handleGetHistory}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-md text-xs font-mono transition-colors"
          >
            Retry Fetch
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-screen bg-zinc-950 text-zinc-100 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-zinc-900 px-6 py-4 shrink-0 flex justify-between items-center bg-zinc-950/80 backdrop-blur-md">
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            Analysis History
          </h1>
          <p className="text-xs text-zinc-500 font-mono mt-0.5">
            Review history logs and static AI breakdowns ({reviewHistory.length} files)
          </p>
        </div>
      </header>

      {/* Split Screen Panel */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Side: History List */}
        <div className="w-80 border-r border-zinc-900 flex flex-col shrink-0 overflow-y-auto scrollbar-thumb-[#393547] scrollbar-track-[#17161a] scrollbar-thin bg-zinc-950/40">
          {reviewHistory.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <p className="text-xs text-zinc-500 font-mono">No review history found.</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-900/60">
              {reviewHistory?.map((review) => {
                const isSelected = selectedReview?.id === review.id;
                const counts = getSeverityCounts(review.ai_review?.issues);
                return (
                  <button
                    key={review.id}
                    onClick={() => setSelectedReview(review)}
                    className={`w-full text-left p-4 transition-all duration-150 flex flex-col gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-zinc-900/80 border-l-2 border-indigo-500"
                        : "hover:bg-zinc-900/30 border-l-2 border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 px-1.5 py-0.5 bg-indigo-500/10 rounded border border-indigo-500/20">
                        {review.language}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {formatDate(review.created_at)}
                      </span>
                    </div>

                    <p className="text-xs font-mono text-zinc-400 truncate max-w-[240px]">
                      {review.ai_review?.explanation || "No explanation summary available."}
                    </p>

                    {/* Mini Pills for Severity badges */}
                    <div className="flex items-center gap-1.5 mt-1">
                      {counts.high > 0 && (
                        <span className="text-[9px] font-mono bg-rose-500/10 text-rose-400 px-1 py-0.2 rounded border border-rose-500/15">
                          {counts.high} High
                        </span>
                      )}
                      {counts.medium > 0 && (
                        <span className="text-[9px] font-mono bg-amber-500/10 text-amber-400 px-1 py-0.2 rounded border border-amber-500/15">
                          {counts.medium} Med
                        </span>
                      )}
                      {counts.low > 0 && (
                        <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-1 py-0.2 rounded border border-emerald-500/15">
                          {counts.low} Low
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Inspection View */}
        <div className="flex-1 flex flex-col scrollbar-thumb-[#393547] scrollbar-track-[#17161a] scrollbar-thin  overflow-y-auto bg-zinc-950">
          {selectedReview ? (
            <div className="p-6 space-y-6 max-w-5xl">
              
              {/* Selected Log Overview Card */}
              <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-mono text-zinc-500">RUN-ID: {selectedReview.id}</span>
                    <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2 mt-1">
                      Static Analysis Snapshot 
                      <span className="text-xs font-mono font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full uppercase">
                        {selectedReview.language}
                      </span>
                    </h2>
                    <div className="flex gap-4 py-2">
                      <button onClick={handleOpen} className="flex justify-center items-center gap-1 bg-indigo-800 mt-2 cursor-pointer rounded-md py-1 px-3 hover:bg-indigo-600">
                        Open in Editor 
                        <ArrowUpRightIcon size={16} />
                      </button>
                      <button onClick={handleDelete} className="flex justify-center items-center gap-1 bg-red-500/10 text-red-600 border border-red-500/13 mt-2 cursor-pointer rounded-md py-1 px-3 hover:border-red-500/50 hover:bg-red-500/20">
                        
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono text-zinc-500 block">Analyzed On</span>
                    <span className="text-xs font-mono text-zinc-300">{formatDate(selectedReview.created_at)}</span>
                  </div>
                </div>

                {/* AI Explanation block */}
                <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-lg p-3.5">
                  <h4 className="text-xs font-mono font-bold text-indigo-400 mb-1 flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21l3.813-1.404L13.5 21l4.5-9L9.813 15.904z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 1.5-1.5 3-4.5 3s-4.5-1.5-4.5-3 1.5-3 4.5-3 4.5 1.5 4.5 3z" />
                    </svg>
                    AI Executive Summary
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed font-mono">
                    {selectedReview.ai_review?.explanation}
                  </p>
                </div>
              </div>

              {/* Code Snippet and Issues Container */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Left (or Top) - Code block panel (7 cols) */}
                <div className="xl:col-span-7 bg-zinc-900 border border-zinc-800/80 rounded-xl overflow-hidden flex flex-col">
                  <div className="bg-zinc-950 px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/60"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60"></div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 select-none">READONLY_SANDBOX</span>
                  </div>
                  <div className="p-4 h-full overflow-x-auto scrollbar-thumb-[#393547] scrollbar-track-[#17161a] scrollbar-thin font-mono text-xs text-zinc-300 bg-zinc-950/80 leading-relaxed max-h-[700px]">
                    <pre className="whitespace-pre">
                      <code>{selectedReview.code}</code>
                    </pre>
                  </div>
                </div>

                {/* Right (or Bottom) - Complexity Metric & Dynamic Issues Feed (5 cols) */}
                <div className="xl:col-span-5 space-y-4">
                  {/* Complexity Block */}
                  <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-4">
                    <h3 className="text-xs font-mono font-bold text-zinc-400 mb-2 uppercase tracking-wide">
                      Cyclomatic Complexity & Scope
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                      {selectedReview.ai_review?.complexity}
                    </p>
                  </div>

                  {/* Issues Feed */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wide">
                        Linter & Security Issues ({selectedReview.ai_review?.issues?.length || 0})
                      </h3>
                    </div>

                    <div className="space-y-3 max-h-[360px] overflow-y-auto scrollbar-thumb-[#393547] scrollbar-track-[#17161a] scrollbar-thin pr-1">
                      {selectedReview.ai_review?.issues?.map((issue, idx) => {
                        const isHigh = issue.severity?.toLowerCase() === "high";
                        const isMed = issue.severity?.toLowerCase() === "medium";
                        
                        return (
                          <div 
                            key={idx} 
                            className={`border rounded-lg p-3.5 space-y-2 bg-zinc-900/20 ${
                              isHigh 
                                ? "border-rose-500/25 bg-rose-500/5" 
                                : isMed 
                                ? "border-amber-500/25 bg-amber-500/5" 
                                : "border-zinc-800 bg-zinc-900/10"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                                Line {issue.line}
                              </span>
                              <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                                isHigh 
                                  ? "bg-rose-500/10 text-rose-400" 
                                  : isMed 
                                  ? "bg-amber-500/10 text-amber-400" 
                                  : "bg-zinc-800 text-zinc-300"
                              }`}>
                                {issue.severity}
                              </span>
                            </div>

                            <div>
                              <div className="text-xs font-mono font-bold text-zinc-200">
                                {issue.ruleId} <span className="text-zinc-500 font-normal">({issue.category})</span>
                              </div>
                              <p className="text-xs text-zinc-400 font-sans mt-1 leading-relaxed">
                                {issue.message}
                              </p>
                            </div>

                            {issue.recommendation && (
                              <div className="mt-2 pt-2 border-t border-zinc-900 text-[11px] text-zinc-400 font-mono">
                                <span className="text-indigo-400 font-semibold">Fix suggestion:</span> {issue.recommendation}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
              
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <p className="text-xs text-zinc-500 font-mono">Select a snapshot run on the left column to view the details.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}