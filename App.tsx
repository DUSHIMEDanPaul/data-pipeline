import React, { useState, useEffect, useCallback } from 'react';
import { 
  Database, 
  Server, 
  Play, 
  Settings, 
  Code, 
  RefreshCw, 
  ArrowRight,
  CheckCircle,
  DatabaseZap
} from 'lucide-react';
import { DataSource, LogEntry, TableRow, GeneratedCode } from './types';
import { Terminal } from './components/Terminal';
import { CodeViewer } from './components/CodeViewer';
import { DataVisualizer } from './components/DataVisualizer';
import { generateETLCode, analyzeData } from './services/geminiService';

const MOCK_DATA_CRYPTO: TableRow[] = [
  { id: 1, symbol: 'BTC', price: 64230.50, volume: 34500000000, last_updated: '2023-10-27T10:00:00Z' },
  { id: 2, symbol: 'ETH', price: 3450.12, volume: 15600000000, last_updated: '2023-10-27T10:00:00Z' },
  { id: 3, symbol: 'SOL', price: 145.60, volume: 4500000000, last_updated: '2023-10-27T10:00:00Z' },
  { id: 4, symbol: 'ADA', price: 0.45, volume: 450000000, last_updated: '2023-10-27T10:00:00Z' },
  { id: 5, symbol: 'DOT', price: 7.20, volume: 230000000, last_updated: '2023-10-27T10:00:00Z' },
];

const MOCK_DATA_WEATHER: TableRow[] = [
  { id: 1, city: 'London', temp: 15.4, humidity: 82, condition: 'Cloudy', last_updated: '2023-10-27T10:00:00Z' },
  { id: 2, city: 'New York', temp: 22.1, humidity: 60, condition: 'Sunny', last_updated: '2023-10-27T10:00:00Z' },
  { id: 3, city: 'Tokyo', temp: 19.8, humidity: 75, condition: 'Rain', last_updated: '2023-10-27T10:00:00Z' },
  { id: 4, city: 'Sydney', temp: 25.4, humidity: 55, condition: 'Clear', last_updated: '2023-10-27T10:00:00Z' },
  { id: 5, city: 'Dubai', temp: 35.2, humidity: 40, condition: 'Hot', last_updated: '2023-10-27T10:00:00Z' },
];

const MOCK_DATA_SPORTS: TableRow[] = [
  { id: 1, team: 'Lakers', score: 112, opponent: 'Suns', status: 'Final', last_updated: '2023-10-27T10:00:00Z' },
  { id: 2, team: 'Warriors', score: 108, opponent: 'Kings', status: 'Final', last_updated: '2023-10-27T10:00:00Z' },
  { id: 3, team: 'Celtics', score: 120, opponent: 'Knicks', status: 'Final', last_updated: '2023-10-27T10:00:00Z' },
  { id: 4, team: 'Bulls', score: 98, opponent: 'Heat', status: 'Final', last_updated: '2023-10-27T10:00:00Z' },
  { id: 5, team: 'Bucks', score: 115, opponent: '76ers', status: 'Final', last_updated: '2023-10-27T10:00:00Z' },
];

function App() {
  const [activeSource, setActiveSource] = useState<DataSource>(DataSource.CRYPTO);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [dbRows, setDbRows] = useState<TableRow[]>([]);
  const [generatedCode, setGeneratedCode] = useState<GeneratedCode | null>(null);
  const [analysis, setAnalysis] = useState<string>("");
  const [isAnalysing, setIsAnalysing] = useState(false);

  // Add log helper
  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    }]);
  }, []);

  // Simulate ETL Pipeline
  const runETL = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs([]); // Clear previous run logs
    setDbRows([]); // Clear DB

    addLog('Initiating ETL Pipeline...', 'info');
    
    // EXTRACT
    await new Promise(r => setTimeout(r, 1000));
    addLog(`Connecting to ${activeSource} API...`, 'info');
    await new Promise(r => setTimeout(r, 1200));
    addLog(`HTTP 200 OK. Received ${activeSource === DataSource.CRYPTO ? '5.2KB' : '3.1KB'} JSON payload.`, 'success');
    addLog('Extract step completed.', 'success');

    // TRANSFORM
    await new Promise(r => setTimeout(r, 1000));
    addLog('Parsing JSON data...', 'info');
    addLog('Validating schema and data types...', 'info');
    
    let dataToLoad: TableRow[] = [];
    if (activeSource === DataSource.CRYPTO) dataToLoad = MOCK_DATA_CRYPTO;
    else if (activeSource === DataSource.WEATHER) dataToLoad = MOCK_DATA_WEATHER;
    else dataToLoad = MOCK_DATA_SPORTS;

    // Simulate "Cleaning" - randomize prices slightly to show live feeling
    if (activeSource === DataSource.CRYPTO) {
      dataToLoad = dataToLoad.map(row => ({
        ...row,
        price: Number(row.price) + (Math.random() * 10 - 5), // fluctuating price
        last_updated: new Date().toISOString()
      }));
    }

    addLog(`Transformed ${dataToLoad.length} records. Null checks passed.`, 'success');

    // LOAD
    await new Promise(r => setTimeout(r, 1000));
    addLog('Establishing connection to PostgreSQL database...', 'info');
    addLog('Executing "UPSERT" batch operation...', 'warning');
    await new Promise(r => setTimeout(r, 800));
    
    setDbRows(dataToLoad);
    addLog(`Successfully loaded ${dataToLoad.length} rows into database.`, 'success');
    setIsRunning(false);

    // Trigger AI Analysis
    setIsAnalysing(true);
    const summary = await analyzeData(dataToLoad, activeSource);
    setAnalysis(summary);
    setIsAnalysing(false);
  };

  // Generate Code on Source Change
  useEffect(() => {
    const fetchCode = async () => {
      setGeneratedCode(null); // Loading state for code
      const code = await generateETLCode(activeSource);
      setGeneratedCode(code);
    };
    fetchCode();
  }, [activeSource]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      {/* HEADER */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <DatabaseZap className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">ETL Architect</h1>
              <p className="text-xs text-slate-400">Pipeline Design & Simulation Environment</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 bg-slate-800 rounded-full px-3 py-1 border border-slate-700">
                <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`}></div>
                <span className="text-xs font-mono text-slate-400">{isRunning ? 'SYSTEM ACTIVE' : 'SYSTEM IDLE'}</span>
             </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Controls & Visualization */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          
          {/* CONFIG PANEL */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Settings size={20} className="text-blue-500" />
                Pipeline Configuration
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {[DataSource.CRYPTO, DataSource.WEATHER, DataSource.SPORTS].map((src) => (
                <button
                  key={src}
                  onClick={() => setActiveSource(src)}
                  className={`
                    px-4 py-3 rounded-lg border flex flex-col items-center justify-center gap-2 transition-all
                    ${activeSource === src 
                      ? 'bg-blue-600/10 border-blue-500 text-blue-400' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-800/80 hover:border-slate-600'}
                  `}
                >
                  <span className="text-xs font-mono font-bold tracking-wider">{src} API</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
               <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-300">Run Frequency</span>
                  <span className="text-xs text-slate-500">Scheduled extraction interval</span>
               </div>
               <select className="bg-slate-900 border border-slate-700 rounded px-3 py-1 text-sm outline-none focus:border-blue-500">
                 <option>Every 5 minutes</option>
                 <option>Every 1 hour</option>
                 <option>Every 24 hours</option>
               </select>
            </div>

            <div className="mt-6">
              <button 
                onClick={runETL}
                disabled={isRunning}
                className={`
                  w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all
                  ${isRunning 
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-900/20'}
                `}
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    Executing Pipeline...
                  </>
                ) : (
                  <>
                    <Play size={20} />
                    Run Manual ETL Job
                  </>
                )}
              </button>
            </div>
          </div>

          {/* VISUAL PIPELINE */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 relative overflow-hidden">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
              <Server size={20} className="text-indigo-500" />
              Live Data Flow
            </h2>
            
            <div className="flex items-center justify-between relative z-10 px-4">
              {/* Step 1 */}
              <div className="flex flex-col items-center gap-2">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${isRunning ? 'border-green-500 bg-green-500/20 text-green-400' : 'border-slate-700 bg-slate-800 text-slate-500'}`}>
                  <Server size={20} />
                </div>
                <span className="text-xs font-mono text-slate-400">EXTRACT</span>
              </div>

              {/* Connector */}
              <div className="flex-1 h-0.5 bg-slate-800 mx-2 relative">
                {isRunning && <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-shimmer opacity-50" />}
                <ArrowRight className={`absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 text-slate-600 ${isRunning ? 'text-blue-500 animate-pulse' : ''}`} size={16} />
              </div>

              {/* Step 2 */}
              <div className="flex flex-col items-center gap-2">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${isRunning ? 'border-green-500 bg-green-500/20 text-green-400' : 'border-slate-700 bg-slate-800 text-slate-500'}`}>
                  <RefreshCw size={20} className={isRunning ? 'animate-spin' : ''} />
                </div>
                <span className="text-xs font-mono text-slate-400">TRANSFORM</span>
              </div>

               {/* Connector */}
              <div className="flex-1 h-0.5 bg-slate-800 mx-2 relative">
                <ArrowRight className={`absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 text-slate-600 ${isRunning ? 'text-blue-500 animate-pulse' : ''}`} size={16} />
              </div>

              {/* Step 3 */}
              <div className="flex flex-col items-center gap-2">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${dbRows.length > 0 ? 'border-green-500 bg-green-500/20 text-green-400' : 'border-slate-700 bg-slate-800 text-slate-500'}`}>
                  <Database size={20} />
                </div>
                <span className="text-xs font-mono text-slate-400">LOAD</span>
              </div>
            </div>
            
            <div className="mt-8">
               <Terminal logs={logs} />
            </div>
          </div>
          
           {/* ANALYSIS */}
           {dbRows.length > 0 && (
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 animate-fade-in">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                 <div className="w-5 h-5 flex items-center justify-center bg-purple-500/20 rounded text-purple-400 text-xs font-bold">AI</div>
                 AI Insights
              </h2>
              {isAnalysing ? (
                 <div className="flex items-center gap-2 text-slate-400 text-sm animate-pulse">
                   <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" />
                   Analyzing dataset patterns...
                 </div>
              ) : (
                <div className="bg-purple-900/10 border border-purple-500/20 p-4 rounded-lg">
                   <p className="text-sm text-purple-200 leading-relaxed">
                     {analysis}
                   </p>
                </div>
              )}
            </div>
           )}

        </div>

        {/* RIGHT COLUMN: Database & Code */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          
          {/* DATABASE PREVIEW */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 flex flex-col h-[400px]">
             <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
               <h2 className="text-sm font-semibold flex items-center gap-2 text-slate-300">
                 <Database size={16} />
                 PostgreSQL Database <span className="text-slate-500 font-normal ml-2">(Table: {activeSource.toLowerCase()}_metrics)</span>
               </h2>
               <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                 {dbRows.length} rows
               </span>
             </div>
             
             {/* Chart View */}
             <div className="p-4 border-b border-slate-800">
                <DataVisualizer data={dbRows} source={activeSource} />
             </div>

             {/* Table View */}
             <div className="flex-1 overflow-auto p-0">
               <table className="w-full text-left text-xs font-mono">
                 <thead className="bg-slate-800/50 text-slate-400 sticky top-0 z-10">
                   <tr>
                     {dbRows.length > 0 && Object.keys(dbRows[0]).map(key => (
                       <th key={key} className="p-3 font-medium border-b border-slate-700">{key}</th>
                     ))}
                     {dbRows.length === 0 && <th className="p-3">waiting for data...</th>}
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-800">
                   {dbRows.map((row, idx) => (
                     <tr key={idx} className="hover:bg-slate-800/30 transition-colors text-slate-300">
                       {Object.values(row).map((val, i) => (
                         <td key={i} className="p-3 whitespace-nowrap">
                           {typeof val === 'number' && keyMatchesPrice(Object.keys(row)[i]) 
                             ? `$${val.toFixed(2)}` 
                             : val?.toString()}
                         </td>
                       ))}
                     </tr>
                   ))}
                 </tbody>
               </table>
               {dbRows.length === 0 && (
                 <div className="flex flex-col items-center justify-center h-32 text-slate-600 gap-2">
                   <Database size={24} className="opacity-20" />
                   <p>Database is empty</p>
                 </div>
               )}
             </div>
          </div>

          {/* CODE GENERATOR */}
          <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 flex flex-col overflow-hidden min-h-[400px]">
             <div className="p-4 border-b border-slate-800 bg-slate-900/50">
               <h2 className="text-sm font-semibold flex items-center gap-2 text-slate-300">
                 <Code size={16} />
                 Generated Project Code
               </h2>
               <p className="text-xs text-slate-500 mt-1">Copy these files to build this project locally.</p>
             </div>
             
             <div className="flex-1 p-4 flex flex-col gap-4 overflow-hidden">
               <div className="flex-1 overflow-hidden">
                  {generatedCode ? (
                    <CodeViewer 
                      title="etl_script.py" 
                      language="python" 
                      code={generatedCode.python} 
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-600 border border-dashed border-slate-700 rounded bg-slate-800/20">
                      <div className="flex flex-col items-center gap-2 animate-pulse">
                        <div className="w-4 h-4 bg-blue-500 rounded-full" />
                        Generating Python script...
                      </div>
                    </div>
                  )}
               </div>
               <div className="flex-1 overflow-hidden">
                  {generatedCode ? (
                    <CodeViewer 
                      title="schema.sql" 
                      language="sql" 
                      code={generatedCode.sql} 
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-600 border border-dashed border-slate-700 rounded bg-slate-800/20">
                      Generating SQL Schema...
                    </div>
                  )}
               </div>
             </div>
          </div>

        </div>
      </main>
    </div>
  );
}

// Helper
const keyMatchesPrice = (key: string) => ['price', 'cost', 'value'].some(k => key.toLowerCase().includes(k));

export default App;