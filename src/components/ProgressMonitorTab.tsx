import { useRef, useEffect } from 'react';
import { Terminal, Bot, Zap, CheckCircle2 } from 'lucide-react';
import { AgentLog, OrchestratorStatus } from '../services/aiOrchestrator';
import { Lead } from '../types';
import { exportLeadsToCSV } from '../services/export';

interface Props {
  logs: AgentLog[];
  status: OrchestratorStatus;
  latestLeads: Lead[];
  globalLeads: Lead[];
}

export default function ProgressMonitorTab({ logs, status, latestLeads, globalLeads }: Props) {
  const logsEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const getLogColor = (level: AgentLog['level']) => {
    switch (level) {
      case 'info': return 'text-blue-400';
      case 'success': return 'text-brand-400';
      case 'warning': return 'text-amber-400';
      case 'error': return 'text-red-400';
      default: return 'text-dark-300';
    }
  };

  const getAgentIcon = (agent: AgentLog['agent']) => {
    switch (agent) {
      case 'Manager': return <Bot size={14} className="text-purple-400" />;
      case 'Scraper': return <Terminal size={14} className="text-blue-400" />;
      case 'Verifier': return <CheckCircle2 size={14} className="text-amber-400" />;
      case 'Outreach': return <Zap size={14} className="text-brand-400" />;
      default: return <Bot size={14} />;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-4">
      {/* Terminal View */}
      <div className="flex-1 glass-card rounded-xl border border-dark-700/50 bg-[#0d1117] font-mono text-sm overflow-hidden flex flex-col shadow-2xl shadow-black/50">
        <div className="bg-[#161b22] px-4 py-3 border-b border-dark-700/50 flex items-center gap-2">
          <Terminal size={16} className="text-dark-400" />
          <span className="text-sm font-semibold text-dark-300 tracking-wide uppercase">Live Pipeline Progress Monitor</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-[#0d1117] to-[#0a0d14]">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-dark-500 space-y-3">
              <div className="p-4 rounded-full bg-dark-800/50 border border-dark-700/50">
                <Bot size={40} className="text-dark-400/50" />
              </div>
              <p className="text-lg font-medium text-dark-400">Awaiting execution...</p>
              <p className="text-sm text-dark-600">Commands given in the Agent Command Center will appear here in real-time.</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300 group hover:bg-dark-800/30 p-2 -mx-2 rounded-lg transition-colors">
                <div className="text-dark-500 text-xs mt-0.5 min-w-[80px] font-medium">{log.timestamp}</div>
                <div className="flex items-center gap-1.5 mt-0.5 bg-dark-800/80 border border-dark-700/50 shadow-sm px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                  {getAgentIcon(log.agent)}
                  <span className="text-white drop-shadow-sm">{log.agent}</span>
                </div>
                <div className={`flex-1 ${getLogColor(log.level)} leading-relaxed font-medium tracking-wide`}>
                  {log.message}
                </div>
              </div>
            ))
          )}
          
          {status === 'completed' && latestLeads.length > 0 && (
            <div className="flex flex-col gap-3 mt-8 p-5 bg-gradient-to-br from-dark-800/80 to-dark-800/40 rounded-xl border border-brand-500/30 shadow-lg shadow-brand-500/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2 mb-2">
                <Bot size={18} className="text-brand-400" />
                <p className="text-sm font-bold text-brand-300">Manager Prompt: How would you like to export the verified data?</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => exportLeadsToCSV(latestLeads, 'new_leads.csv')}
                  className="px-5 py-2.5 bg-dark-700 hover:bg-dark-600 text-white text-sm font-medium rounded-lg transition-all border border-dark-600 hover:border-dark-500 shadow-sm"
                >
                  Download Only New Leads ({latestLeads.length})
                </button>
                <button 
                  onClick={() => exportLeadsToCSV(globalLeads, 'all_accumulated_leads.csv')}
                  className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-lg transition-all shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 transform hover:-translate-y-0.5"
                >
                  Append to Global DB & Download All ({globalLeads.length})
                </button>
              </div>
            </div>
          )}
          <div ref={logsEndRef} className="h-4" />
        </div>
      </div>
    </div>
  );
}
