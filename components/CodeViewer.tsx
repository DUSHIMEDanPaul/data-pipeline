import React from 'react';
import { Copy, Terminal as TerminalIcon } from 'lucide-react';

interface CodeViewerProps {
  code: string;
  language: 'python' | 'sql';
  title: string;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ code, language, title }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-2 text-slate-300">
          <TerminalIcon size={16} />
          <span className="font-semibold text-sm">{title}</span>
        </div>
        <button 
          onClick={copyToClipboard}
          className="text-xs flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
        >
          <Copy size={12} /> Copy
        </button>
      </div>
      <pre className="p-4 overflow-auto text-sm font-mono text-slate-300 h-96">
        <code>{code}</code>
      </pre>
    </div>
  );
};