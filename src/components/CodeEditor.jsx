import React, { useState, useEffect } from "react";
import SimpleEditor from "react-simple-code-editor";
import Prism from "prismjs";

// Import the baseline Prism Tomorrow night theme for VS Code-like dark mode token coloring
import "prismjs/themes/prism-tomorrow.css";

// Supported languages map for Prism tokenization
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";

const Editor = SimpleEditor.default || SimpleEditor;

export const CodeEditor = ({
  value,
  onChange,
  language = "javascript",
  placeholder = "// Dump your source code here...",
  heightClass = "h-[500px]",
}) => {
  const [lineCount, setLineCount] = useState(1);

  // Synchronize line counts based on text wrapping/newlines
  useEffect(() => {
    const lines = value.split("\n").length;
    setLineCount(lines || 1);
  }, [value]);

  // Highlight function required by react-simple-code-editor
  const highlightCode = (code) => {
    const grammar = Prism.languages[language] || Prism.languages.javascript;
    return Prism.highlight(code, grammar, language);
  };

  return (
    <div className="relative flex-1 w-full h-full rounded-lg border border-zinc-800 bg-[#101010] text-zinc-300 transition-colors focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 overflow-hidden">
      
      {/* Editor Context Wrapper */}
      <div className={`flex flex-1 h-full min-h-[500px]  font-mono text-xs leading-relaxed overflow-y-auto`}>
        
        {/* Dynamic Line Numbers Column */}
        <div 
          className="sticky left-0 z-0 pointer-events-none select-none text-right pr-3 pl-4 pt-4 text-zinc-600  border-zinc-800/50 bg-[#101010]"
          aria-hidden="true"
        >
          {Array.from({ length: lineCount }).map((_, index) => ( 
            <div key={index} className="h-[18px]">
              {index + 1}
            </div>
          ))}
        </div>

        {/* Core Code Editor Input Layer */}
        <div className="z-10 flex-1 h-full min-h-full  pt-4 pr-4 pb-12">
          <Editor
            value={value}
            onValueChange={onChange}
            highlight={highlightCode}
            padding={0}
            placeholder={placeholder}
            className="w-full focus:outline-none"
            style={{
              fontFamily: '"Fira code", "Fira Mono", Consolas, Menlo, Monaco, monospace',
              fontSize: 12,
              lineHeight: "18px",
            }}
            textareaClassName="focus:outline-none resize-none min-h-full"
            preClassName="m-0 bg-transparent pointer-events-none"
          />
        </div>
      </div>

      {/* Meta Bar Overlay (Absolute Positioned Bottom Right) */}
      <div className="absolute bottom-3 right-3 flex items-center gap-3 bg-[#1e1e1e]/90 backdrop-blur-sm pl-2 py-0.5 rounded pointer-events-none z-20">
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
          {language}
        </span>
        <span className="text-[10px] font-mono text-zinc-600">
          Chars: {value.length}
        </span>
      </div>
    </div>
  );
};