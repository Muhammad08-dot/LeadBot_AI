import { useState } from 'react';
import { Search, MapPin, Play, ExternalLink, CheckCircle2, Loader2, Clock, Globe, Star, Phone, Building2 } from 'lucide-react';
import { SearchQuery, Lead } from '../types';

interface Props {
  queries: SearchQuery[];
  leads: Lead[];
  onRunScraper: (query: string, location: string) => void;
}

export default function ScraperTab({ queries, leads, onRunScraper }: Props) {
  const [searchQuery, setSearchQuery] = useState('Software Houses');
  const [location, setLocation] = useState('Lahore');
  const [isRunning, setIsRunning] = useState(false);

  const locations = ['Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Rawalpindi', 'Multan', 'Peshawar'];

  const handleRun = () => {
    setIsRunning(true);
    onRunScraper(searchQuery, location);
    setTimeout(() => setIsRunning(false), 3000);
  };

  const recentLeads = leads.filter(l => l.status === 'scraped' || l.status === 'processing').slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">SerpAPI Data Scraper</h2>
          <p className="text-dark-400 text-sm mt-1">Extract business data from Google Maps via SerpAPI</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-dark-800 border border-dark-700/50 text-dark-400 text-xs">
            API: SerpAPI v2
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
            Connected
          </span>
        </div>
      </div>

      {/* Search Configuration */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <Search size={16} className="text-brand-400" />
          Dynamic Query Configuration
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="text-xs text-dark-400 font-medium mb-1.5 block">Search Query (q parameter)</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg px-3 py-2.5 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all"
              placeholder="e.g., Software Houses"
            />
          </div>
          <div>
            <label className="text-xs text-dark-400 font-medium mb-1.5 block">Target Location</label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg pl-8 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500/50 transition-all appearance-none"
              >
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}, Pakistan</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleRun}
              disabled={isRunning}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 cursor-not-allowed'
                  : 'bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-500/20'
              }`}
            >
              {isRunning ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Scraping...
                </>
              ) : (
                <>
                  <Play size={16} />
                  Run Scraper
                </>
              )}
            </button>
          </div>
        </div>

        {/* API Request Preview */}
        <div className="mt-4 p-3 rounded-lg bg-dark-900/60 border border-dark-700/30">
          <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-1.5">HTTP Request Preview</p>
          <code className="text-xs text-brand-300 font-mono break-all">
            GET https://serpapi.com/search.json?engine=google_maps&q={encodeURIComponent(searchQuery + ' in ' + location)}&ll=@31.5204,74.3587,14z&type=search&api_key=***
          </code>
        </div>
      </div>

      {/* Query History */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <Clock size={16} className="text-blue-400" />
          Query Execution History
        </h3>
        <div className="space-y-2">
          {queries.map((q, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-dark-800/40 border border-dark-700/20 hover:border-dark-600/40 transition-all">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                q.status === 'completed' ? 'bg-brand-500/15' : q.status === 'running' ? 'bg-amber-500/15' : 'bg-dark-700/30'
              }`}>
                {q.status === 'completed' ? (
                  <CheckCircle2 size={16} className="text-brand-400" />
                ) : q.status === 'running' ? (
                  <Loader2 size={16} className="text-amber-400 animate-spin" />
                ) : (
                  <Clock size={16} className="text-dark-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">{q.query}</p>
                <p className="text-xs text-dark-500">{new Date(q.timestamp).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-dark-300">{q.resultsCount} results</p>
                <p className={`text-[10px] uppercase tracking-wider font-medium ${
                  q.status === 'completed' ? 'text-brand-400' : q.status === 'running' ? 'text-amber-400' : 'text-dark-500'
                }`}>{q.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Raw Data Preview */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <Globe size={16} className="text-purple-400" />
            Extracted Raw Data Preview
          </h3>
          <span className="text-xs text-dark-400">{recentLeads.length} records</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-700/30">
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Business Name</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Phone (Raw)</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Website</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Address</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3">Rating</th>
              </tr>
            </thead>
            <tbody>
              {recentLeads.map((lead) => (
                <tr key={lead.id} className="border-b border-dark-800/30 hover:bg-dark-800/20">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <Building2 size={14} className="text-dark-500" />
                      <span className="text-white font-medium">{lead.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-1.5">
                      <Phone size={12} className="text-dark-500" />
                      <code className="text-xs text-dark-300 font-mono">{lead.phone || 'N/A'}</code>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <a href="#" className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1 truncate max-w-[200px]">
                      {lead.website || 'N/A'}
                      <ExternalLink size={10} />
                    </a>
                  </td>
                  <td className="py-3 pr-4 text-xs text-dark-400 max-w-[200px] truncate">{lead.address}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-1">
                      <Star size={12} className="text-amber-400 fill-amber-400" />
                      <span className="text-xs text-dark-300">{lead.rating}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* JSON Preview */}
        <div className="mt-4 p-3 rounded-lg bg-dark-900/60 border border-dark-700/30">
          <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-2">Sample JSON Response (SerpAPI)</p>
          <pre className="text-[11px] text-dark-300 font-mono overflow-x-auto whitespace-pre">
{JSON.stringify({
  local_results: [{
    title: recentLeads[0]?.name || "Sample Company",
    phone: recentLeads[0]?.phone || "0300-1234567",
    website: recentLeads[0]?.website || "https://example.com",
    address: recentLeads[0]?.address || "123 Main Blvd, Lahore",
    rating: recentLeads[0]?.rating || 4.5,
    type: "Software company"
  }]
}, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
