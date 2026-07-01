import { useState } from 'react';
import { Database, Search, Filter, Download, RefreshCw, CheckCircle2, Clock, MessageSquare, XCircle, Star, ExternalLink, ArrowUpDown, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { Lead } from '../types';

interface Props {
  leads: Lead[];
  sheetsConnected?: boolean;
  sheetsLoading?: boolean;
  onRefresh?: () => Promise<void>;
}

type SortKey = 'name' | 'city' | 'rating' | 'status';

export default function DatabaseTab({ leads, sheetsConnected = false, sheetsLoading = false, onRefresh }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'mobile' | 'landline' | 'unknown'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const filtered = leads
    .filter(l => {
      if (searchTerm && !l.name.toLowerCase().includes(searchTerm.toLowerCase()) && !l.city.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      if (filterCategory !== 'all' && l.category !== filterCategory) return false;
      if (filterStatus !== 'all' && l.status !== filterStatus) return false;
      return true;
    })
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'rating') return (a.rating - b.rating) * dir;
      return a[sortKey].localeCompare(b[sortKey]) * dir;
    });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle2 size={14} className="text-brand-400" />;
      case 'sent': return <MessageSquare size={14} className="text-blue-400" />;
      case 'delivered': return <CheckCircle2 size={14} className="text-purple-400" />;
      case 'read': return <CheckCircle2 size={14} className="text-amber-400" />;
      case 'failed': return <XCircle size={14} className="text-red-400" />;
      case 'processing': return <Clock size={14} className="text-amber-400" />;
      default: return <Clock size={14} className="text-dark-500" />;
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-brand-500/15 text-brand-400 border-brand-500/30';
      case 'sent': return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'delivered': return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'read': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'failed': return 'bg-red-500/15 text-red-400 border-red-500/30';
      case 'processing': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      default: return 'bg-dark-700/30 text-dark-400 border-dark-600/30';
    }
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Name', 'Phone', 'Normalized Phone', 'Category', 'City', 'Rating', 'Website', 'Status', 'Scraped At'];
    const rows = filtered.map(l => [
      l.id, l.name, l.phone, l.normalizedPhone, l.category, l.city, l.rating, l.website, l.status, l.scrapedAt
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Lead Database (Google Sheets)</h2>
          <p className="text-dark-400 text-sm mt-1">Centralized storage with Upsert deduplication logic</p>
        </div>
        <div className="flex items-center gap-2">
          {onRefresh && (
            <button 
              onClick={handleRefresh}
              disabled={refreshing || sheetsLoading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-dark-800 border border-dark-700/50 text-dark-300 text-xs hover:text-white hover:border-dark-600 transition-all disabled:opacity-50"
            >
              {refreshing || sheetsLoading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Sync Sheets
            </button>
          )}
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-dark-800 border border-dark-700/50 text-dark-300 text-xs hover:text-white hover:border-dark-600 transition-all"
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Connection Status Banner */}
      <div className={`glass-card rounded-xl p-4 ${sheetsConnected ? 'border-brand-500/30' : 'border-amber-500/30'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${sheetsConnected ? 'bg-brand-500/15' : 'bg-amber-500/15'}`}>
            {sheetsConnected ? <Cloud size={20} className="text-brand-400" /> : <CloudOff size={20} className="text-amber-400" />}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-white">
                {sheetsConnected ? 'Connected to Google Sheets' : 'Using Local Demo Data'}
              </p>
              {sheetsConnected && (
                <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-brand-500/15 text-brand-400 border border-brand-500/30">
                  LIVE
                </span>
              )}
            </div>
            <p className="text-xs text-dark-400 mt-0.5">
              {sheetsConnected 
                ? 'Data is synced in real-time with your Google Sheet. Changes are automatically saved.'
                : 'Go to Settings → Google Sheets Setup to connect your spreadsheet for persistent storage.'}
            </p>
          </div>
          {sheetsConnected && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-500/15 border border-brand-500/30">
              <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              <span className="text-xs text-brand-400 font-medium">Synced</span>
            </div>
          )}
        </div>
      </div>

      {/* Upsert Logic Info */}
      <div className="glass-card rounded-xl p-4 border-brand-500/20">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Database size={16} className="text-brand-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Upsert (Update/Insert) Deduplication Active</p>
            <p className="text-xs text-dark-400 mt-1">
              Primary Key: <code className="text-brand-300 bg-dark-800 px-1.5 py-0.5 rounded">company_name</code> + <code className="text-brand-300 bg-dark-800 px-1.5 py-0.5 rounded">website</code>
              — Duplicate entries are automatically merged. Secondary pipeline runs skip existing records.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-[320px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search leads..."
            className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-brand-500/50 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-1.5">
          <Filter size={14} className="text-dark-500" />
          {(['all', 'mobile', 'landline', 'unknown'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterCategory === cat
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                  : 'bg-dark-800/50 text-dark-400 border border-dark-700/30 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-dark-800/80 border border-dark-600/50 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500/50 transition-all appearance-none"
        >
          <option value="all">All Status</option>
          <option value="scraped">Scraped</option>
          <option value="processing">Processing</option>
          <option value="verified">Verified</option>
          <option value="sent">Sent</option>
          <option value="delivered">Delivered</option>
          <option value="read">Read</option>
          <option value="failed">Failed</option>
        </select>

        <span className="text-xs text-dark-400 ml-auto">{filtered.length} of {leads.length} records</span>
      </div>

      {/* Data Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-dark-800/40 border-b border-dark-700/30">
                <th className="text-left text-xs text-dark-400 font-medium p-3 pr-4">
                  <button onClick={() => handleSort('name')} className="flex items-center gap-1 hover:text-white transition-colors">
                    Company <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left text-xs text-dark-400 font-medium p-3 pr-4">Phone</th>
                <th className="text-left text-xs text-dark-400 font-medium p-3 pr-4">Normalized</th>
                <th className="text-left text-xs text-dark-400 font-medium p-3 pr-4">Category</th>
                <th className="text-left text-xs text-dark-400 font-medium p-3 pr-4">
                  <button onClick={() => handleSort('city')} className="flex items-center gap-1 hover:text-white transition-colors">
                    City <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left text-xs text-dark-400 font-medium p-3 pr-4">
                  <button onClick={() => handleSort('rating')} className="flex items-center gap-1 hover:text-white transition-colors">
                    Rating <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left text-xs text-dark-400 font-medium p-3 pr-4">Website</th>
                <th className="text-left text-xs text-dark-400 font-medium p-3">
                  <button onClick={() => handleSort('status')} className="flex items-center gap-1 hover:text-white transition-colors">
                    Status <ArrowUpDown size={12} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-dark-500 text-sm">
                    {sheetsConnected ? 'No leads found in your Google Sheet.' : 'No leads match your filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr key={lead.id} className="border-b border-dark-800/30 hover:bg-dark-800/20 transition-colors">
                    <td className="p-3 pr-4">
                      <p className="text-white text-xs font-medium">{lead.name}</p>
                      <p className="text-[10px] text-dark-500 mt-0.5 truncate max-w-[180px]">{lead.address}</p>
                    </td>
                    <td className="p-3 pr-4">
                      <code className="text-xs text-dark-400 font-mono">{lead.phone}</code>
                    </td>
                    <td className="p-3 pr-4">
                      <code className={`text-xs font-mono ${lead.category === 'mobile' ? 'text-brand-300' : 'text-dark-500'}`}>
                        {lead.normalizedPhone}
                      </code>
                    </td>
                    <td className="p-3 pr-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium uppercase border ${
                        lead.category === 'mobile'
                          ? 'bg-brand-500/10 text-brand-400 border-brand-500/20'
                          : lead.category === 'landline'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {lead.category}
                      </span>
                    </td>
                    <td className="p-3 pr-4 text-xs text-dark-300">{lead.city}</td>
                    <td className="p-3 pr-4">
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-amber-400 fill-amber-400" />
                        <span className="text-xs text-dark-300">{lead.rating}</span>
                      </div>
                    </td>
                    <td className="p-3 pr-4">
                      <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 text-[11px] flex items-center gap-1 truncate max-w-[140px]">
                        <ExternalLink size={10} className="flex-shrink-0" />
                        <span className="truncate">{lead.website.replace('https://', '')}</span>
                      </a>
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium capitalize border ${statusColor(lead.status)}`}>
                        {statusIcon(lead.status)}
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
