
import React, { useState, useMemo } from 'react';
import { PullRequest } from '../types';
import Tooltip from './Tooltip';

interface PRListProps {
  prs: PullRequest[];
}

const PRList: React.FC<PRListProps> = ({ prs }) => {
  const [filterAuthor, setFilterAuthor] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterLabel, setFilterLabel] = useState<string>('');

  const authors = useMemo(() => Array.from(new Set(prs.map(p => p.author))).sort(), [prs]);
  const labels = useMemo(() => Array.from(new Set(prs.flatMap(p => p.labels))).sort(), [prs]);
  const statuses = ['open', 'merged', 'closed'];

  const filteredPrs = useMemo(() => {
    return prs.filter(pr => {
      const matchAuthor = filterAuthor === '' || pr.author === filterAuthor;
      const matchStatus = filterStatus === '' || pr.state === filterStatus;
      const matchLabel = filterLabel === '' || pr.labels.includes(filterLabel);
      return matchAuthor && matchStatus && matchLabel;
    });
  }, [prs, filterAuthor, filterStatus, filterLabel]);

  const clearFilters = () => {
    setFilterAuthor('');
    setFilterStatus('');
    setFilterLabel('');
  };

  const hasFilters = filterAuthor !== '' || filterStatus !== '' || filterLabel !== '';

  const getStatusDescription = (state: string) => {
    switch(state) {
      case 'merged': return 'Changes integrated into the target branch';
      case 'open': return 'Active discussion or work in progress';
      case 'closed': return 'Discarded without merging';
      default: return '';
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-full">
      <div className="px-6 py-4 border-b border-slate-100 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-800">Pull Request Explorer</h2>
          <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
            Showing {filteredPrs.length} of {prs.length}
          </span>
        </div>
        
        {/* Filter Bar */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[140px]">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 ml-1">Author</label>
            <select 
              value={filterAuthor}
              onChange={(e) => setFilterAuthor(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            >
              <option value="">All Authors</option>
              {authors.map(author => (
                <option key={author} value={author}>{author}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[140px]">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 ml-1">Status</label>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            >
              <option value="">All Statuses</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[140px]">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 ml-1">Label</label>
            <select 
              value={filterLabel}
              onChange={(e) => setFilterLabel(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            >
              <option value="">All Labels</option>
              {labels.map(label => (
                <option key={label} value={label}>{label}</option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <div className="pt-5">
              <button 
                onClick={clearFilters}
                className="text-xs text-red-500 font-semibold hover:text-red-600 px-2 py-2 transition-colors flex items-center gap-1"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-medium">
            <tr>
              <th className="px-6 py-4">Pull Request</th>
              <th className="px-6 py-4">Author</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Labels</th>
              <th className="px-6 py-4">Changes</th>
              <th className="px-6 py-4">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredPrs.length > 0 ? (
              filteredPrs.map((pr) => (
                <tr key={pr.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <Tooltip content={pr.title} position="right">
                        <span className="font-semibold text-slate-800 line-clamp-1">{pr.title}</span>
                      </Tooltip>
                      <span className="text-xs text-slate-400 font-mono">#{pr.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Tooltip content={`View developer profile for ${pr.author}`}>
                      <div className="flex items-center gap-2 cursor-pointer">
                        <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600">
                          {pr.author[0].toUpperCase()}
                        </div>
                        <span className="text-sm text-slate-600">{pr.author}</span>
                      </div>
                    </Tooltip>
                  </td>
                  <td className="px-6 py-4">
                    <Tooltip content={getStatusDescription(pr.state)}>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider cursor-help ${
                        pr.state === 'merged' ? 'bg-purple-100 text-purple-700' : 
                        pr.state === 'open' ? 'bg-green-100 text-green-700' : 
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {pr.state}
                      </span>
                    </Tooltip>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {pr.labels.slice(0, 2).map(label => (
                        <Tooltip key={label} content={`Category: ${label}`}>
                          <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 whitespace-nowrap">
                            {label}
                          </span>
                        </Tooltip>
                      ))}
                      {pr.labels.length > 2 && (
                        <Tooltip content={pr.labels.slice(2).join(', ')}>
                          <span className="text-[9px] text-slate-400 cursor-help">+{pr.labels.length - 2} more</span>
                        </Tooltip>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Tooltip content={`${pr.linesAdded} additions and ${pr.linesRemoved} deletions`}>
                      <div className="flex items-center gap-2 text-xs font-mono cursor-help">
                        <span className="text-green-600">+{pr.linesAdded}</span>
                        <span className="text-red-600">-{pr.linesRemoved}</span>
                      </div>
                    </Tooltip>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {new Date(pr.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <svg className="w-12 h-12 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    <p className="text-sm font-medium">No pull requests match your filters</p>
                    <button onClick={clearFilters} className="mt-2 text-indigo-600 text-xs font-bold hover:underline">Clear all filters</button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PRList;
