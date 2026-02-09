
import React from 'react';
import { AIInsight } from '../types';
import Tooltip from './Tooltip';

interface InsightsPanelProps {
  insights: AIInsight[];
  loading: boolean;
}

const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights, loading }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"></path></svg>
          AI Excellence Advisor
        </h2>
        {loading && <div className="text-xs text-indigo-500 animate-pulse font-medium">Analyzing patterns...</div>}
      </div>

      {loading ? (
        <div className="grid gap-4">
          {[1, 2].map(i => (
            <div key={i} className="glass-card p-6 rounded-2xl animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/4 mb-4"></div>
              <div className="h-3 bg-slate-100 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-slate-100 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {insights.map((insight, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl hover:border-indigo-200 transition-all border border-transparent">
              <div className="flex items-center gap-2 mb-3">
                <Tooltip content={`Severity: ${insight.severity.toUpperCase()}`}>
                  <span className={`w-2.5 h-2.5 rounded-full cursor-help shadow-sm ${
                    insight.severity === 'high' ? 'bg-red-500' : 
                    insight.severity === 'medium' ? 'bg-amber-500' : 'bg-blue-500'
                  }`}></span>
                </Tooltip>
                <h3 className="font-bold text-slate-800">{insight.title}</h3>
                <span className="text-[10px] uppercase font-bold text-slate-400 ml-auto tracking-widest">{insight.severity} Priority</span>
              </div>
              <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                {insight.description}
              </p>
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100/50">
                <h4 className="text-xs font-bold text-indigo-700 uppercase mb-1 flex items-center gap-1.5">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Recommended Action
                </h4>
                <p className="text-sm text-indigo-900">{insight.recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InsightsPanel;
