import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalProps {
  logs: LogEntry[];
}

export const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 font-mono text-sm h-64 overflow-y-auto shadow-inner">
      <div className="text-slate-400 mb-2 border-b border-slate-700 pb-1 flex justify-between">
        <span>> ETL_Process_Monitor.exe</span>
        <span className="text-xs text-slate-500">v1.0.4</span>
      </div>
      <div className="flex flex-col gap-1">
        {logs.length === 0 && <span className="text-slate-600 italic">Waiting for process initiation...</span>}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2">
            <span className="text-slate-500 whitespace-nowrap">[{log.timestamp}]</span>
            <span className={`
              ${log.type === 'info' ? 'text-blue-400' : ''}
              ${log.type === 'success' ? 'text-green-400' : ''}
              ${log.type === 'error' ? 'text-red-400' : ''}
              ${log.type === 'warning' ? 'text-yellow-400' : ''}
            `}>
              {log.message}
            </span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};