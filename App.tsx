
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PullRequest, AIInsight, PRMetrics, ConnectorConfig, AIModelConfig } from './types';
import { MOCK_PRS } from './constants';
import { CONFIG } from './ConfigConstants';
import { calculateMetrics } from './utils/metricsCalculator';
import { analyzePRPerformance } from './services/geminiService';
import { fetchLivePRs } from './services/dataService';
import MetricsCard from './components/MetricsCard';
import PRList from './components/PRList';
import InsightsPanel from './components/InsightsPanel';
import ConnectionModal from './components/ConnectionModal';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, Line, ComposedChart } from 'recharts';

const App: React.FC = () => {
  const [prs, setPrs] = useState<PullRequest[]>(MOCK_PRS);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'prs' | 'insights'>('dashboard');
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const [config, setConfig] = useState<{ source: ConnectorConfig, ai: AIModelConfig }>({
    source: {
      provider: 'demo',
      repoUrl: CONFIG.PROVIDERS.GITHUB.DEFAULT_REPO,
      token: '',
      isConnected: true
    },
    ai: {
      intensity: CONFIG.AI.DEFAULT_INTENSITY as any,
      focus: CONFIG.AI.DEFAULT_FOCUS as any,
      customInstructions: ''
    }
  });

  const metrics = useMemo(() => calculateMetrics(prs), [prs]);

  const chartData = useMemo(() => {
    if (prs.length === 0) return [];
    const groups: Record<string, number> = {};
    const sortedPrs = [...prs].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    
    sortedPrs.forEach(p => {
      const d = new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      groups[d] = (groups[d] || 0) + 1;
    });

    const data = Object.entries(groups).map(([name, count]) => ({ name, count }));

    const n = data.length;
    if (n < 2) return data.map(d => ({ ...d, trend: d.count }));

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += data[i].count;
      sumXY += i * data[i].count;
      sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return data.map((d, i) => ({
      ...d,
      trend: Number((slope * i + intercept).toFixed(2))
    }));
  }, [prs]);

  // Data Fetching logic
  const fetchData = async () => {
    setIsLoadingData(true);
    setError(null);
    
    try {
      if (config.source.provider === 'demo') {
        setPrs(MOCK_PRS);
      } else {
        const liveData = await fetchLivePRs(config.source);
        setPrs(liveData);
        if (liveData.length === 0) {
          setError("Connected successfully, but no pull requests were found.");
        }
      }
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error("Fetch Error:", err);
      setError(err.message || "An unexpected error occurred while fetching data.");
    } finally {
      setIsLoadingData(false);
    }
  };

  // Re-fetch when config changes
  useEffect(() => {
    fetchData();
  }, [config.source.provider, config.source.repoUrl, config.source.token]);

  // AI Insights Trigger - Depends on PR data and AI config
  useEffect(() => {
    const fetchInsights = async () => {
      if (prs.length === 0) {
        setInsights([]);
        return;
      }
      setIsAnalyzing(true);
      try {
        const result = await analyzePRPerformance(prs, config.ai);
        setInsights(result);
      } catch (e) {
        console.error("Insight generation failed:", e);
      } finally {
        setIsAnalyzing(false);
      }
    };

    fetchInsights();
  }, [prs, config.ai]);

  const handleConfigSave = (source: ConnectorConfig, ai: AIModelConfig) => {
    // Force refresh by updating state
    setConfig({ source, ai });
    setIsConfigOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <ConnectionModal 
        isOpen={isConfigOpen} 
        onClose={() => setIsConfigOpen(false)} 
        config={config}
        onSave={handleConfigSave}
      />

      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-auto lg:h-screen z-10">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-indigo-100 shadow-lg">EX</div>
            <h1 className="font-bold text-slate-900 tracking-tight leading-none">Engineering<br/><span className="text-indigo-600">Excellence</span></h1>
          </div>

          <nav className="space-y-1">
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
              Dashboard
            </button>
            <button onClick={() => setActiveTab('prs')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'prs' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
              PR Explorer
            </button>
            <button onClick={() => setActiveTab('insights')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'insights' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              AI Insights
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
           <div className="mb-4">
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${config.source.provider === 'demo' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                {config.source.provider === 'demo' ? 'Demo Environment' : 'Live: ' + config.source.provider}
              </span>
           </div>
           <button 
             onClick={() => setIsConfigOpen(true)}
             className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
           >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              Adjust Connection
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-slate-50 overflow-y-auto">
        <header className="px-6 lg:px-10 py-6 bg-white border-b border-slate-200 flex flex-wrap justify-between items-center sticky top-0 z-20 gap-4">
          <div className="min-w-[200px]">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              Organization Pulse
              {isLoadingData && <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>}
            </h2>
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <span className="truncate max-w-[200px]">
                {config.source.provider === 'demo' ? 'Sample Data' : `${config.source.provider}: ${config.source.repoUrl}`}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-400 whitespace-nowrap">Updated: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
             {error && (
               <div className="flex items-center px-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100 max-w-sm animate-in fade-in slide-in-from-top-1">
                 <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                 <span className="line-clamp-2">{error}</span>
                 <button onClick={() => setError(null)} className="ml-2 hover:bg-red-100 p-1 rounded-md">✕</button>
               </div>
             )}
             <button 
                onClick={fetchData} 
                disabled={isLoadingData}
                className={`p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors ${isLoadingData ? 'animate-spin cursor-not-allowed' : ''}`}
                title="Refresh Data"
              >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
             </button>
             <button onClick={() => setIsConfigOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm active:scale-95">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.826L10.242 9.172a4 4 0 015.656 0l4 4a4 4 0 01-5.656 5.656l-1.102 1.101m-.758-4.826L12 14"></path></svg>
               {config.source.provider === 'demo' ? 'Connect Live Data' : 'Manage Connection'}
             </button>
          </div>
        </header>

        <div className="p-6 lg:p-10 space-y-10">
          {activeTab === 'dashboard' && (
            <>
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricsCard 
                  label="Avg. Cycle Time"
                  value={`${metrics.averageCycleTimeHours.toFixed(1)}h`}
                  description="Creation to Merge"
                  icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
                />
                <MetricsCard 
                  label="Review Latency"
                  value={`${metrics.averageTimeUntilFirstReviewHours.toFixed(1)}h`}
                  description="Time to First Review"
                  icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"></path></svg>}
                />
                <MetricsCard 
                  label="PR Throughput"
                  value={metrics.mergedCount}
                  description="Recent Merges"
                  icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
                />
                <MetricsCard 
                  label="Merge Ratio"
                  value={`${((metrics.mergedCount / Math.max(1, metrics.mergedCount + metrics.openCount)) * 100).toFixed(0)}%`}
                  description="PR Closure Rate"
                  icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>}
                />
              </section>

              <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass-card p-8 rounded-3xl">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">Engineering Activity</h3>
                      <p className="text-sm text-slate-400">Creation volume with <span className="text-rose-500 font-bold">Trendline</span></p>
                    </div>
                  </div>
                  <div className="h-64">
                    {chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData}>
                          <defs>
                            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={CONFIG.THEME.PRIMARY_COLOR} stopOpacity={0.1}/>
                              <stop offset="95%" stopColor={CONFIG.THEME.PRIMARY_COLOR} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                          <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                          <Area type="monotone" dataKey="count" stroke={CONFIG.THEME.PRIMARY_COLOR} strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                          <Line type="monotone" dataKey="trend" stroke={CONFIG.THEME.TRENDLINE_COLOR} strokeWidth={2} dot={false} strokeDasharray="5 5" />
                        </ComposedChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                        Insufficient data for activity chart
                      </div>
                    )}
                  </div>
                </div>

                <div className="glass-card p-8 rounded-3xl flex flex-col justify-center">
                  <div className="text-center">
                    <div className="inline-flex p-4 bg-indigo-50 text-indigo-600 rounded-2xl mb-4">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">AI Advisor Ready</h3>
                    <p className="text-sm text-slate-500 mb-6">Currently optimizing for <span className="text-indigo-600 font-bold uppercase text-xs">{config.ai.focus}</span> with <span className="text-indigo-600 font-bold uppercase text-xs">{config.ai.intensity}</span> focus.</p>
                    <button onClick={() => setActiveTab('insights')} className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors">
                      View Insights
                    </button>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                <PRList prs={prs} />
                <InsightsPanel insights={insights} loading={isAnalyzing} />
              </section>
            </>
          )}

          {activeTab === 'prs' && <PRList prs={prs} />}
          {activeTab === 'insights' && <div className="max-w-4xl mx-auto"><InsightsPanel insights={insights} loading={isAnalyzing} /></div>}
        </div>
      </main>
    </div>
  );
};

export default App;
