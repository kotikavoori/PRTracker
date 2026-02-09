
import React, { useState } from 'react';
import { ConnectorConfig, AIModelConfig, ProviderType } from '../types';

interface ConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: { source: ConnectorConfig, ai: AIModelConfig };
  onSave: (source: ConnectorConfig, ai: AIModelConfig) => void;
}

const ConnectionModal: React.FC<ConnectionModalProps> = ({ isOpen, onClose, config, onSave }) => {
  const [source, setSource] = useState<ConnectorConfig>(config.source);
  const [ai, setAi] = useState<AIModelConfig>(config.ai);
  const [activeTab, setActiveTab] = useState<'source' | 'ai'>('source');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="flex border-b border-slate-100">
          <button 
            onClick={() => setActiveTab('source')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'source' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}
          >
            Source Connectivity
          </button>
          <button 
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'ai' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}
          >
            AI Strategy
          </button>
        </div>

        <div className="p-8 max-h-[70vh] overflow-y-auto">
          {activeTab === 'source' ? (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-3">Platform Provider</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['github', 'azure_devops', 'demo'] as ProviderType[]).map(p => (
                    <button
                      key={p}
                      onClick={() => setSource({ ...source, provider: p })}
                      className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${source.provider === p ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                    >
                      {p === 'github' ? 'GitHub' : p === 'azure_devops' ? 'Azure DevOps' : 'Demo Mode'}
                    </button>
                  ))}
                </div>
              </div>

              {source.provider !== 'demo' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Repository URL / Project Path</label>
                    <input 
                      type="text" 
                      value={source.repoUrl}
                      onChange={e => setSource({ ...source, repoUrl: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                      placeholder="e.g. org/repository"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Personal Access Token (PAT)</label>
                    <input 
                      type="password" 
                      value={source.token}
                      onChange={e => setSource({ ...source, token: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                      placeholder="••••••••••••••••"
                    />
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Analysis Focus</label>
                  <select 
                    value={ai.focus}
                    onChange={e => setAi({ ...ai, focus: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none"
                  >
                    <option value="velocity">Cycle Time & Velocity</option>
                    <option value="quality">Code Quality & Safety</option>
                    <option value="collaboration">Team Collaboration</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Model Intensity</label>
                  <select 
                    value={ai.intensity}
                    onChange={e => setAi({ ...ai, intensity: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none"
                  >
                    <option value="high-level">Executive Summary</option>
                    <option value="balanced">Standard Analysis</option>
                    <option value="rigorous">Deep Process Mining</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Custom System Persona</label>
                <textarea 
                  rows={4}
                  value={ai.customInstructions}
                  onChange={e => setAi({ ...ai, customInstructions: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none"
                  placeholder="e.g. You are a strict technical lead focused on eliminating duplicate reviews..."
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">
            Cancel
          </button>
          <button 
            onClick={() => onSave(source, ai)}
            className="px-8 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md active:scale-95"
          >
            Apply Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConnectionModal;
