import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Sidebar from './components/Sidebar';
import AgentCommandCenter from './components/AgentCommandCenter';
import ProgressMonitorTab from './components/ProgressMonitorTab';
import DatabaseTab from './components/DatabaseTab';
import SettingsTab from './components/SettingsTab';
import { generatePipelineStats } from './mockData';
import { Bell, User, Search, Cloud, CloudOff } from 'lucide-react';
import { Lead, TabId, SearchQuery, PipelineStats } from './types';
import { AIOrchestrator, AgentLog, OrchestratorStatus } from './services/aiOrchestrator';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [pipelineRunning, setPipelineRunning] = useState(true);
  const [activeStage, setActiveStage] = useState(0);
  const [localLeads, setLocalLeads] = useState<Lead[]>([]);

  const leads: Lead[] = localLeads;

  // Orchestrator State Lift
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [status, setStatus] = useState<OrchestratorStatus>('idle');
  const [latestLeads, setLatestLeads] = useState<Lead[]>([]);

  // Create orchestrator instance once
  const orchestrator = useRef(new AIOrchestrator(setLogs, setStatus));
  
  // Re-sync orchestrator
  useEffect(() => {
    orchestrator.current = new AIOrchestrator(setLogs, setStatus);
  }, []);
  
  const stats: PipelineStats = useMemo(() => generatePipelineStats(leads), [leads]);

  // Simulate pipeline cycling
  useEffect(() => {
    if (!pipelineRunning) return;
    const interval = setInterval(() => {
      setActiveStage(prev => (prev + 1) % 4);
    }, 2500);
    return () => clearInterval(interval);
  }, [pipelineRunning]);

  const handleRunGoal = useCallback(async (prompt: string) => {
    // 1. Auto-switch to progress tab immediately
    setActiveTab('progress');
    setLatestLeads([]);
    
    // 2. Execute Goal
    const newLeads = await orchestrator.current.runGoal(prompt);
    
    if (newLeads && newLeads.length > 0) {
      setLatestLeads(newLeads);
      setLocalLeads(prev => [...newLeads, ...prev]);
    }
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AgentCommandCenter status={status} onRunGoal={handleRunGoal} />;
      case 'progress':
        return <ProgressMonitorTab logs={logs} status={status} latestLeads={latestLeads} globalLeads={leads} />;
      case 'database':
        return (
          <DatabaseTab 
            leads={leads} 
            sheetsConnected={false}
            sheetsLoading={false}
            onRefresh={async () => {}}
          />
        );
      case 'settings':
        return <SettingsTab appsScriptUrl="" sheetsConnected={false} onConfigureSheets={async () => false} onTestSheets={async () => false} />;
      default:
        return <AgentCommandCenter status={status} onRunGoal={handleRunGoal} />;
    }
  };

  const tabTitles: Record<TabId, string> = {
    dashboard: 'Agent Command Center',
    progress: 'Pipeline Progress Monitor',
    database: 'Lead Database',
    settings: 'System Configuration',
  };

  return (
    <div className="min-h-screen bg-dark-950 text-white">
      {/* Background grid effect */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        pipelineRunning={pipelineRunning}
      />

      <main className={`relative z-10 transition-all duration-300 ${sidebarCollapsed ? 'ml-[68px]' : 'ml-64'}`}>
        {/* Top Bar */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-dark-950/80 border-b border-dark-700/30 px-6 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">{tabTitles[activeTab]}</h2>
              <p className="text-xs text-dark-400 mt-0.5">Automated B2B Lead Generation Pipeline</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Sheets Connection Status Removed */}
              <div
                className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 bg-brand-500/15 text-brand-400 border border-brand-500/30"
              >
                <Cloud size={14} />
                Local DB Sync
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
