import { 
  LayoutDashboard, Search, Cpu, Database, MessageSquare, Settings, Bot, 
  Zap, ChevronLeft, ChevronRight 
} from 'lucide-react';
import { TabId } from '../types';

interface SidebarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  pipelineRunning: boolean;
}

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Agent Command Center', icon: <Bot size={20} /> },
  { id: 'progress', label: 'Progress Monitor', icon: <Cpu size={20} /> },

  { id: 'database', label: 'Lead Database', icon: <Database size={20} /> },
  { id: 'settings', label: 'Configuration', icon: <Settings size={20} /> },
];

export default function Sidebar({ activeTab, setActiveTab, collapsed, setCollapsed, pipelineRunning }: SidebarProps) {
  return (
    <aside className={`fixed left-0 top-0 h-screen bg-dark-950 border-r border-dark-700/50 z-50 flex flex-col transition-all duration-300 ${collapsed ? 'w-[68px]' : 'w-64'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-dark-700/50">
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-500/20">
          <Bot size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-base font-bold text-white tracking-tight">LeadBot AI</h1>
            <p className="text-[10px] text-dark-400 tracking-wider uppercase">Outreach Engine</p>
          </div>
        )}
      </div>


      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
              ${activeTab === item.id
                ? 'bg-brand-500/15 text-brand-400 shadow-sm shadow-brand-500/10'
                : 'text-dark-400 hover:text-white hover:bg-dark-800/60'
              }`}
          >
            <span className={`flex-shrink-0 ${activeTab === item.id ? 'text-brand-400' : 'text-dark-500 group-hover:text-dark-300'}`}>
              {item.icon}
            </span>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="mx-3 mb-4 p-2 rounded-lg text-dark-500 hover:text-white hover:bg-dark-800/60 transition-colors flex items-center justify-center"
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
    </aside>
  );
}
