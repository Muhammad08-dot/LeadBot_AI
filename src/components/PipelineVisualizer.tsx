import { Search, Cpu, Database, MessageSquare, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { PipelineStats } from '../types';

interface Props {
  stats: PipelineStats;
  pipelineRunning: boolean;
  activeStage: number;
}

const stages = [
  { icon: Search, label: 'SerpAPI Scraper', desc: 'Google Maps Extraction', key: 'totalScraped' },
  { icon: Cpu, label: 'ML Processor', desc: 'Clean, Classify, Normalize', key: 'processed' },
  { icon: Database, label: 'Google Sheets', desc: 'Upsert / Dedup Store', key: 'verified' },
  { icon: MessageSquare, label: 'WhatsApp Gateway', desc: 'Outbound Messaging', key: 'messagesSent' },
];

export default function PipelineVisualizer({ stats, pipelineRunning, activeStage }: Props) {
  return (
    <div className="glass-card rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-white font-semibold text-sm">Pipeline Architecture</h3>
          <p className="text-dark-400 text-xs mt-0.5">Real-time workflow visualization</p>
        </div>
        <div className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 ${
          pipelineRunning ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30' : 'bg-dark-700/50 text-dark-400 border border-dark-600/30'
        }`}>
          {pipelineRunning ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
          {pipelineRunning ? 'Processing' : 'Idle'}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        {stages.map((stage, i) => {
          const Icon = stage.icon;
          const count = stats[stage.key as keyof PipelineStats];
          const isActive = pipelineRunning && i === activeStage;
          const isCompleted = pipelineRunning && i < activeStage;

          return (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={`flex-1 rounded-xl p-4 text-center transition-all duration-500 border ${
                isActive
                  ? 'bg-brand-500/15 border-brand-500/40 shadow-lg shadow-brand-500/10'
                  : isCompleted
                    ? 'bg-brand-500/5 border-brand-500/20'
                    : 'bg-dark-800/40 border-dark-700/30'
              }`}>
                <div className={`w-10 h-10 rounded-xl mx-auto flex items-center justify-center mb-2 ${
                  isActive ? 'bg-brand-500/20' : isCompleted ? 'bg-brand-500/10' : 'bg-dark-700/50'
                }`}>
                  {isActive ? (
                    <Loader2 size={20} className="text-brand-400 animate-spin" />
                  ) : (
                    <Icon size={20} className={isCompleted ? 'text-brand-400' : 'text-dark-400'} />
                  )}
                </div>
                <p className={`text-xs font-semibold ${isActive || isCompleted ? 'text-white' : 'text-dark-300'}`}>{stage.label}</p>
                <p className="text-[10px] text-dark-500 mt-0.5">{stage.desc}</p>
                <div className={`mt-2 text-lg font-bold ${isActive ? 'text-brand-400' : isCompleted ? 'text-brand-300' : 'text-dark-400'}`}>
                  {count}
                </div>
              </div>
              {i < stages.length - 1 && (
                <ArrowRight size={16} className={`flex-shrink-0 ${
                  isCompleted ? 'text-brand-400' : 'text-dark-600'
                } ${isActive ? 'animate-pulse' : ''}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
