import { useState } from 'react';
import { Settings, Key, Globe, MessageSquare, Shield, Save, CheckCircle2, AlertTriangle, Server, Webhook } from 'lucide-react';
import { 
  getSerpApiKey, setSerpApiKey as saveSerpApiKey,
  getGeminiApiKey, setGeminiApiKey as saveGeminiApiKey
} from '../services/settings';

interface Props {
  appsScriptUrl: string;
  sheetsConnected: boolean;
  onConfigureSheets: (url: string) => Promise<boolean>;
  onTestSheets: () => Promise<boolean>;
}

export default function SettingsTab({ appsScriptUrl, sheetsConnected, onConfigureSheets, onTestSheets }: Props) {
  const [serpApiKey, setSerpApiKey] = useState(getSerpApiKey() || 'sk-serp-****************************');
  const [geminiApiKey, setGeminiApiKey] = useState(getGeminiApiKey() || 'AIzaSy****************************');
  const [orchestration, setOrchestration] = useState('agentic');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    saveSerpApiKey(serpApiKey);
    saveGeminiApiKey(geminiApiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">System Configuration</h2>
          <p className="text-dark-400 text-sm mt-1">API keys, endpoints, and integration settings</p>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            saved
              ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
              : 'bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-500/20'
          }`}
        >
          {saved ? <><CheckCircle2 size={16} /> Saved!</> : <><Save size={16} /> Save Settings</>}
        </button>
      </div>


      {/* Tech Stack Overview */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <Server size={16} className="text-blue-400" />
          Technical Stack Configuration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Orchestration Layer', value: orchestration === 'n8n' ? 'n8n' : 'Zapier', icon: '⚡', color: 'border-purple-500/30 bg-purple-500/5' },
            { label: 'Data Engine API', value: 'SerpAPI (Google Maps)', icon: '🔍', color: 'border-blue-500/30 bg-blue-500/5' },
            { label: 'Processing Engine', value: 'JavaScript (Node.js)', icon: '⚙️', color: 'border-amber-500/30 bg-amber-500/5' },
            { label: 'Outreach Protocol', value: 'WhatsApp Gateway API', icon: '💬', color: 'border-brand-500/30 bg-brand-500/5' },
          ].map((item, i) => (
            <div key={i} className={`rounded-lg p-3 border ${item.color}`}>
              <span className="text-lg">{item.icon}</span>
              <p className="text-[10px] text-dark-400 uppercase tracking-wider mt-2">{item.label}</p>
              <p className="text-xs text-white font-medium mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* SerpAPI Configuration */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
            <Globe size={16} className="text-blue-400" />
            SerpAPI Configuration
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-dark-400 mb-1.5 block">API Key</label>
              <div className="relative">
                <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
                <input
                  type="password"
                  value={serpApiKey}
                  onChange={(e) => setSerpApiKey(e.target.value)}
                  autoComplete="new-password"
                  className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-dark-400 mb-1.5 block">Search Engine</label>
              <select className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all appearance-none">
                <option>Google Maps (google_maps)</option>
                <option>Google Search (google)</option>
                <option>Google Local (google_local)</option>
              </select>
            </div>
            <div className="p-2.5 rounded-lg bg-dark-900/60 border border-dark-700/30">
              <p className="text-[10px] text-dark-500 uppercase tracking-wider">Endpoint</p>
              <code className="text-xs text-blue-300 font-mono">https://serpapi.com/search.json</code>
            </div>
          </div>
        </div>


      </div>

      {/* Orchestration */}
      <div className="glass-card rounded-xl p-5 border-purple-500/20">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <Settings size={16} className="text-purple-400" />
          Agentic AI Orchestrator
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-dark-400 mb-1.5 block">Google Gemini API Key</label>
            <div className="relative">
              <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                autoComplete="new-password"
                className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-all"
                placeholder="AIzaSy..."
              />
            </div>
            <p className="text-[10px] text-dark-400 mt-1.5">Required for the AI Manager and Outreach Agents</p>
          </div>
          <div className="p-2.5 rounded-lg bg-dark-900/60 border border-dark-700/30 flex items-center">
            <div>
              <p className="text-[10px] text-dark-500 uppercase tracking-wider">Active Mode</p>
              <p className="text-xs text-purple-300 mt-1">Autonomous Agent Mode</p>
            </div>
          </div>
        </div>
      </div>

      {/* Security & Non-Functional */}
      <div className="glass-card rounded-xl p-5 border-amber-500/20">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <Shield size={16} className="text-amber-400" />
          Non-Functional Requirements & Security
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-brand-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-white font-medium">Anti-Spam Throttling</p>
                <p className="text-[11px] text-dark-400">Randomized 30-60s delays between outbound requests</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-brand-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-white font-medium">Error Exception Handling</p>
                <p className="text-[11px] text-dark-400">Fallback to "N/A" for missing fields — no unhandled breaks</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-brand-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-white font-medium">Deduplication Guard</p>
                <p className="text-[11px] text-dark-400">Upsert logic prevents duplicate row insertion</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-brand-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-white font-medium">Rate Limit Compliance</p>
                <p className="text-[11px] text-dark-400">Respects WhatsApp gateway API rate limits</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-white font-medium">Account Protection</p>
                <p className="text-[11px] text-dark-400">Sender profile blacklist prevention active</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="text-brand-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-white font-medium">Landline Filtering</p>
                <p className="text-[11px] text-dark-400">PTCL numbers auto-filtered from messaging queue</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
