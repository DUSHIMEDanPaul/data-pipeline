import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { DataSource, TableRow } from '../types';

interface DataVisualizerProps {
  data: TableRow[];
  source: DataSource;
}

export const DataVisualizer: React.FC<DataVisualizerProps> = ({ data, source }) => {
  if (data.length === 0) return (
    <div className="h-64 flex items-center justify-center text-slate-500 border border-dashed border-slate-700 rounded-lg">
      No data to visualize yet. Run the ETL pipeline.
    </div>
  );

  // Helper to format data for charts based on source type
  const chartData = data.map((item, index) => ({
    name: index.toString(),
    ...item
  }));

  return (
    <div className="h-64 w-full bg-slate-800/50 rounded-lg p-4 border border-slate-700">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Data Trend Analysis</h3>
      <ResponsiveContainer width="100%" height="100%">
        {source === DataSource.CRYPTO ? (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="symbol" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
            />
            <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        ) : (
          <BarChart data={chartData}>
             <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
             <XAxis dataKey={source === DataSource.WEATHER ? "city" : "team"} stroke="#94a3b8" fontSize={12} />
             <YAxis stroke="#94a3b8" fontSize={12} />
             <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
             />
             <Bar dataKey={source === DataSource.WEATHER ? "temp" : "score"} fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};