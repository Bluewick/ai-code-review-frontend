import React, { useState, useMemo, useRef } from 'react';
import Sidebar from './components/Sidebar';
import { CodeEditorPanel } from './components/CodeEditorPanel';
import { CodeEditor } from './components/CodeEditor';
import hljs from "highlight.js/lib/common";
import { useLinter } from './hooks/useLinter';
import Workspace from './components/Workspace';
import History from './components/History';
import Settings from './components/Settings';

// ==========================================
// MOCK DATA FOR THE DEMO WORKSPACE
// ==========================================
const MOCK_LANGUAGES = [
  { value: 'bash', label: 'Bash / Shell' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'css', label: 'CSS' },
  { value: 'go', label: 'Go' },
  { value: 'xml', label: 'HTML / XML' },
  { value: 'java', label: 'Java' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'json', label: 'JSON' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'php', label: 'PHP' },
  { value: 'python', label: 'Python' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'rust', label: 'Rust' },
  { value: 'sql', label: 'SQL' },
  { value: 'swift', label: 'Swift' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'yaml', label: 'YAML' },
];

export default function CodeReview() {
  // Navigation State
  const [currentNav, setCurrentNav] = useState('dashboard');
  
  // Ingestion Tab States
  const [ingestionTab, setIngestionTab] = useState('paste'); // 'upload' | 'paste'
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [codeContent, setCodeContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  // File input reference for browser selection dialog
  const fileInputRef = useRef(null);
  
  // Feedback Panel Tab States
  const [activeFeedbackTab, setActiveFeedbackTab] = useState('bugs'); // 'bugs' | 'performance' | 'bp'
  
  // Highlighted lines based on feedback interactions
  const [hoveredIssueLines, setHoveredIssueLines] = useState([]);

  // AI Review States
  const [aiReviewData, setAiReviewData] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);

  const diagnostics = useLinter(codeContent, selectedLanguage);

  // Clear AI review data on code change or language change to keep in sync
  const handleCodeChange = (newCode) => {
    setCodeContent(newCode);
    if (aiReviewData) setAiReviewData(null);
  };

  const SALT = "co-audit-salt-19283"; // Fixed salt for local device derivation

  async function getKey(password) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );
    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: enc.encode(SALT),
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
  }


  async function decryptData(cipherText, secret = "local-device-pass") {
    try {
      if (!cipherText || !cipherText.includes(':')) return '';
      const [ivHex, encryptedHex] = cipherText.split(':');
      
      // Reconstruct Uint8Arrays from Hex strings
      const iv = new Uint8Array(ivHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
      const encrypted = new Uint8Array(encryptedHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
      
      const cryptoKey = await getKey(secret);
      const decrypted = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv },
        cryptoKey,
        encrypted
      );
      
      const dec = new TextDecoder();
      return dec.decode(decrypted);
    } catch (err) {
      console.error("Decryption failed:", err);
      return ''; // Returns empty if decryption fails or salt mismatches
    }
  }

  const handleExecuteReview = async () => {
    if (!codeContent.trim()) return;
    setIsReviewing(true);
    setAiReviewData(null);
    try {
      const token = localStorage.getItem("authToken");
      const encApiKey = localStorage.getItem("GEMINI_API_KEY_SECURE");
      const apiKey = await decryptData(encApiKey);

      console.log("apiKey:",apiKey)
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          ...(apiKey && { "x-gemini-api-key": apiKey })
        },
        body: JSON.stringify({
          code: codeContent,
          language: selectedLanguage,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to retrieve AI review.");
      }
      setAiReviewData(result.data?.ai_review);
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setIsReviewing(false);
    }
  };

  const combinedDiagnostics = useMemo(() => {
    const aiIssues = aiReviewData?.issues || [];
    return [...diagnostics, ...aiIssues];
  }, [diagnostics, aiReviewData]);

  console.log(combinedDiagnostics);

  // Handles language switching and updating snippet
  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setSelectedLanguage(lang);
  };

  // Handles drag visual state
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Shared processing function for handling actual file uploads
  const processUploadedFile = (file) => {
    if (!file) return;
    
    setIsUploading(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const fileText = event.target.result;
        setCodeContent(fileText);
        
        // Match extension mapping to correct highlighters
        const extension = file.name.split('.').pop()?.toLowerCase();
        const languageMapping = {
          js: 'javascript',
          jsx: 'javascript',
          ts: 'typescript',
          tsx: 'typescript',
          py: 'python',
          json: 'json',
          rs: 'rust',
          go: 'go',
          java: 'java',
          cs: 'csharp',
          cpp: 'cpp',
          c: 'c',
          sh: 'bash',
          sql: 'sql'
        };
        
        if (extension && languageMapping[extension]) {
          setSelectedLanguage(languageMapping[extension]); 
        }

        // Successfully transition tabs and stop the loader spinner
        setIngestionTab('paste');
      } catch (err) {
        console.error("Error setting code properties:", err);
      } finally {
        setIsUploading(false);
      }
    };

    reader.onerror = (err) => {
      console.error("Error reading file:", err);
      setIsUploading(false);
      alert("Failed to read the selected file.");
    };

    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processUploadedFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processUploadedFile(files[0]);
    }
  };

  const detectLanguage = (text) => {
    if (!text || text.trim().length < 5) return "javascript";
    
    const cleanText = text.trim();
    if (
        /System\.(out|err)\.print/g.test(cleanText) || 
        /public\s+static\s+void\s+main/g.test(cleanText) ||
        /import\s+java\./g.test(cleanText)
    ) {
      return "java";
    }
    try {
      const result = hljs.highlightAuto(text);
      return result.language || "javascript";
    } catch (e) {
      return "javascript";
    }
  };

  const handlePaste = (event) => {  
    const pastedText = event.clipboardData.getData("text");
 
    if (codeContent == '') {
      const detected = detectLanguage(pastedText);
      setSelectedLanguage(detected);
    }
  };

  return (
    <div className="flex w-full h-screen bg-zinc-950 text-zinc-100 font-sans antialiased">
      
      {/* ==========================================
          SIDEBAR NAVIGATION
          ========================================== */}
      <Sidebar currentNav={currentNav} setCurrentNav={setCurrentNav} />

      {/* ==========================================
          MAIN AREA CONTENT
          ========================================== */}
      {currentNav === 'dashboard' &&      
        <div className="h-screen overflow-y-auto scrollbar-thumb-[#393547] scrollbar-track-[#17161a] scrollbar-auto w-full">

          {/* Outer Dashboard Wrapper */}
          <div className=" p-6 space-y-8">
            
            {/* Welcome & System Stats */}
            <section className="flex flex-col mb-2 lg:flex-row justify-between lg:items-center gap-4 border-b border-zinc-900 pb-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-zinc-100 font-sans">
                  AI Code Review
                </h1>
                
              </div>
             
            </section>

            {/* ==========================================
                HERO / INGESTION ZONE
              ========================================== */}

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                
                <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                  <button
                    onClick={() => setIngestionTab('paste')}
                    className={`px-3 py-2 text-xs font-medium cursor-pointer rounded-md transition-all ${
                      ingestionTab === 'paste'
                        ? 'bg-zinc-800 text-indigo-400 shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Paste Snippet
                  </button>
                  <button
                    onClick={() => setIngestionTab('upload')}
                    className={`px-3 py-2 text-xs font-medium cursor-pointer rounded-md transition-all ${
                      ingestionTab === 'upload'
                        ? 'bg-zinc-800 text-indigo-400 shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Upload File
                  </button>
                </div>
              </div>

              {/* Ingestion Panel Frame */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl relative">
                
                {/* Top Configuration Bar */}
                <div className="bg-zinc-900/60 border-b border-zinc-800 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5 mr-2">
                      <span className="w-3 h-3 rounded-full bg-zinc-800"></span>
                      <span className="w-3 h-3 rounded-full bg-zinc-800"></span>
                      <span className="w-3 h-3 rounded-full bg-zinc-800"></span>
                    </div>
                    {/* <span className="text-xs text-zinc-400 font-mono">Code Editor</span> */}
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="language-select" className="text-xs text-zinc-500 font-mono">language:</label>
                    <select
                      id="language-select"
                      value={selectedLanguage}
                      onChange={handleLanguageChange}
                      className="bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-300 rounded px-2.5 py-1 focus:ring-1 focus:ring-indigo-500 outline-none"
                    >
                      {MOCK_LANGUAGES.map((lang) => (
                        <option key={lang.value} value={lang.value}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tab Display Area */}
                <div className="p-4 h-full min-h-full">
                  {ingestionTab === 'paste' ? (
                    <div onPaste={handlePaste} className="relative cursor-text min-h-[600px]">              
                      <CodeEditor
                        value={codeContent}
                        onChange={handleCodeChange}
                        language={selectedLanguage}
                        heightClass="h-64"
                      />

                      <div className="p-3 bg-zinc-900 rounded-lg border border-zinc-800 text-xs text-zinc-500 font-mono">
                        Lines: {codeContent.split("\n").length}
                      </div>
                    </div>
                  ) : (
                    <div 
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="h-48 border-2 border-dashed border-zinc-800/80 hover:border-indigo-500/50 rounded-lg flex flex-col items-center justify-center transition-all duration-200 bg-zinc-900/10 group p-6"
                    >
                      {/* Hidden Native File Input */}
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileSelect} 
                        className="hidden" 
                        accept=".js,.jsx,.ts,.tsx,.py,.rs,.go,.java,.cs,.cpp,.c,.sh,.sql,.json,.txt"
                      />

                      {isUploading ? (
                        <div className="flex flex-col items-center gap-3">
                          <svg className="w-8 h-8 text-indigo-500 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-sm font-mono text-indigo-400">Uploading and parsing AST structure...</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <svg className="w-10 h-10 text-zinc-500 group-hover:text-indigo-400 transition-colors mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
                          </svg>
                          <p className="text-sm text-zinc-300 font-medium">Drag & drop raw files here</p>
                          <p className="text-xs text-zinc-500 mt-1 mb-4">Supports TypeScript, JavaScript, Python, Rust, Go up to 10MB</p>
                          
                          {/* Dedicated Upload Button */}
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-4 py-1.5 text-xs font-mono font-medium bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white text-zinc-300 rounded-lg transition-all duration-150 cursor-pointer"
                          >
                            Browse Files
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Submissions Action Area */}
                  <div className="flex justify-end gap-3 mt-4 border-t border-zinc-900 pt-4">
                    <button 
                      onClick={() => {
                        setCodeContent('');
                        setAiReviewData(null);
                      }}
                      className="px-4 py-2 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-all border border-transparent hover:border-zinc-800 rounded-lg cursor-pointer"
                    >
                      Reset Code
                    </button>
                    <button
                      onClick={handleExecuteReview}
                      disabled={isReviewing || !codeContent.trim()}
                      className="px-5 py-2 text-xs font-mono font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all duration-200 shadow-[0_4px_12px_rgba(79,70,229,0.2)] active:translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center gap-2"
                    >
                      {isReviewing ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          AI AUDITING...
                        </>
                      ) : (
                        <>
                          Generate AI Review →
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {codeContent.length > 5 &&
              <Workspace 
              codeContent={codeContent} 
              selectedLanguage={selectedLanguage} 
              diagnostics={combinedDiagnostics} 
              aiSummary={aiReviewData ? { explanation: aiReviewData.explanation, complexity: aiReviewData.complexity } : null}
            />}

          </div>

          {/* Footer info panel */}
          <footer className="border-t border-zinc-900 bg-zinc-950/60 py-4 px-6 mt-12 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-zinc-500 font-mono">
              Designed for sub-millisecond local indexing. Powered by IntelliCode API.
            </p>
            <div className="flex items-center gap-4 text-xs text-zinc-400">
              <a href="#help" className="hover:text-zinc-200 transition-colors">Support</a>
              <a href="#changelog" className="hover:text-zinc-200 transition-colors">Changelog</a>
            </div>
          </footer>

        </div>
      }

      {currentNav === 'history' &&
        <History
        setCodeContent={setCodeContent} 
        setSelectedLanguage={setSelectedLanguage}
        setAiReviewData={setAiReviewData} 
        setCurrentNav={setCurrentNav}
        /> 
      } 

       {currentNav === 'settings' &&
        <Settings />
       }  
    </div>
  );
}