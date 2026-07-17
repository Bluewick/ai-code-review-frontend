import React from 'react';
import CodeEditor from '@uiw/react-textarea-code-editor';

export const CodeEditorPanel = ({
  value,
  onChange,
  language = 'js',
  placeholder = '// Dump your source code here...',
}) => {
  return (
    <div className="relative  w-full rounded-lg border border-zinc-800 bg-[#161617] overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
      {/* Scrollable Editor Container */}
      <div className="h-full min-h-[500px] overflow-auto font-mono text-xs leading-relaxed custom-scrollbar">
        <CodeEditor
          value={value}
          language={language}
          placeholder={placeholder}
          onChange={(ev) => onChange(ev.target.value)}
          padding={16}
          data-color-mode="dark"
          style={{
            backgroundColor: '#161617',
            fontFamily: 'ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace',
            minHeight: '100%',
          }}
        />
      </div>

      {/* Meta Bar */}
      <div className="absolute bottom-3 right-3 flex items-center gap-2 pointer-events-none select-none bg-[#1e1e1e]/80 backdrop-blur-sm pl-2 py-0.5 rounded">
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">{language}</span>
        <span className="text-zinc-700">|</span>
        <span className="text-[10px] font-mono text-zinc-500">Chars: {value.length}</span>
      </div>
    </div>
  );
};