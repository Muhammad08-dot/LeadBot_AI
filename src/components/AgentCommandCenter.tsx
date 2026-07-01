import { useState } from 'react';
import { Send, Bot, Zap, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { OrchestratorStatus } from '../services/aiOrchestrator';

interface Props {
  status: OrchestratorStatus;
  onRunGoal: (prompt: string) => void;
}

export default function AgentCommandCenter({ status, onRunGoal }: Props) {
  const [goalPrompt, setGoalPrompt] = useState('');
  const [managerPrompt, setManagerPrompt] = useState('');

  const handleGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalPrompt.trim() || status === 'running') return;

    const currentPrompt = goalPrompt;
    setGoalPrompt('');
    onRunGoal(currentPrompt);
  };

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managerPrompt.trim() || status === 'running') return;

    const currentPrompt = managerPrompt;
    setManagerPrompt('');
    onRunGoal(currentPrompt);
  };

  const handleQuickCommand = (cmd: string) => {
    setGoalPrompt(cmd);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Bot size={24} className="text-purple-400" />
            Agent Command Center
          </h2>
          <p className="text-dark-400 text-sm mt-1">Provide a goal and watch the agents execute it autonomously.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 border ${
            status === 'running' ? 'bg-purple-500/15 text-purple-400 border-purple-500/30' :
            status === 'error' ? 'bg-red-500/15 text-red-400 border-red-500/30' :
            status === 'completed' ? 'bg-brand-500/15 text-brand-400 border-brand-500/30' :
            'bg-dark-800/60 text-dark-400 border-dark-700/30'
          }`}>
            {status === 'running' && <RefreshCw size={14} className="animate-spin" />}
            {status === 'completed' && <CheckCircle2 size={14} />}
            {status === 'error' && <AlertTriangle size={14} />}
            {status === 'idle' && <Zap size={14} />}
            Status: {status.charAt(0).toUpperCase() + status.slice(1)}
          </div>
        </div>
      </div>

      <div className="flex-1 glass-card rounded-xl border border-dark-700/50 bg-[#0d1117] p-8 flex flex-col items-center justify-center text-center">
        <Bot size={48} className="text-brand-400/20 mb-6" />
        <h3 className="text-2xl font-bold text-white mb-2">Ready for Instructions</h3>
        <p className="text-dark-400 max-w-md mb-8">
          Use the command inputs below to direct the AI Manager. As soon as you hit send, you will be redirected to the Progress Monitor to watch the agents execute your goal step-by-step.
        </p>
      </div>

      <div>
        {/* Quick Commands */}
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[10px] text-dark-500 uppercase tracking-wider self-center mr-2">Quick Commands:</span>
          <button onClick={() => handleQuickCommand('Find software houses in Lahore')} className="px-3 py-1.5 rounded-full bg-dark-800 border border-dark-700 text-xs text-dark-300 hover:text-white hover:border-purple-500/50 transition-all whitespace-nowrap">
            🏢 Find Software Houses
          </button>
          <button onClick={() => handleQuickCommand('Find real estate agents in Dubai')} className="px-3 py-1.5 rounded-full bg-dark-800 border border-dark-700 text-xs text-dark-300 hover:text-white hover:border-purple-500/50 transition-all whitespace-nowrap">
            🏠 Real Estate Search
          </button>
        </div>

      {/* Input Area - Extraction Goals */}
      <form onSubmit={handleGoalSubmit} className="relative mt-2">
        <div className="absolute -top-2.5 left-4 bg-[#0d1117] px-2 text-[10px] text-brand-400 font-bold uppercase tracking-wider z-10 rounded-full border border-dark-600/50">Extraction Goal</div>
        <input
          type="text"
          value={goalPrompt}
          onChange={(e) => setGoalPrompt(e.target.value)}
          disabled={status === 'running'}
          placeholder="Enter a task to extract leads (e.g., 'Find 10 plumbers in NYC')..."
          className="w-full bg-dark-800/80 border border-dark-600/50 rounded-xl pl-4 pr-14 py-3.5 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-brand-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          type="submit"
          disabled={!goalPrompt.trim() || status === 'running'}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:bg-dark-700 disabled:text-dark-500 text-white transition-all shadow-lg shadow-brand-500/20 disabled:shadow-none"
        >
          <Send size={16} className={status === 'running' ? 'animate-pulse' : ''} />
        </button>
      </form>

      {/* Input Area - Direct Manager Command */}
      <form onSubmit={handleCommandSubmit} className="relative mt-1 mb-1">
        <div className="absolute -top-2.5 left-4 bg-[#0d1117] px-2 text-[10px] text-purple-400 font-bold uppercase tracking-wider z-10 rounded-full border border-dark-600/50">Manager Command</div>
        <input
          type="text"
          value={managerPrompt}
          onChange={(e) => setManagerPrompt(e.target.value)}
          disabled={status === 'running'}
          placeholder="Chat directly with the Manager (e.g., 'Check progress')..."
          className="w-full bg-dark-800/80 border border-dark-600/50 rounded-xl pl-4 pr-14 py-3.5 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          type="submit"
          disabled={!managerPrompt.trim() || status === 'running'}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-lg bg-purple-500 hover:bg-purple-600 disabled:bg-dark-700 disabled:text-dark-500 text-white transition-all shadow-lg shadow-purple-500/20 disabled:shadow-none"
        >
          <Bot size={16} className={status === 'running' ? 'animate-pulse' : ''} />
        </button>
      </form>
      </div>
    </div>
  );
}
