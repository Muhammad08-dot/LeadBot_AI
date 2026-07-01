import { Search, UserCheck, MessageSquare, CheckCheck, AlertTriangle, Eye, TrendingUp, Globe } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import StatsCard from './StatsCard';
import PipelineVisualizer from './PipelineVisualizer';
import { Lead, PipelineStats } from '../types';
import { chartData, cityDistribution, hourlyActivity } from '../mockData';

interface Props {
  leads: Lead[];
  stats: PipelineStats;
  pipelineRunning: boolean;
  activeStage: number;
}

export default function DashboardTab({ leads, stats, pipelineRunning, activeStage }: Props) {
  const mobileLeads = leads.filter(l => l.category === 'mobile').length;
  const landlineLeads = leads.filter(l => l.category === 'landline').length;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Scraped"
          value={stats.totalScraped}
          change="+12 today"
          changeType="positive"
          icon={<Search size={20} />}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/15"
        />
        <StatsCard
          title="Verified Leads"
          value={stats.verified}
          change={`${mobileLeads} mobile, ${landlineLeads} PTCL`}
          changeType="neutral"
          icon={<UserCheck size={20} />}
          iconColor="text-brand-400"
          iconBg="bg-brand-500/15"
        />
        <StatsCard
          title="Messages Sent"
          value={stats.messagesSent}
          change={`${stats.delivered} delivered`}
          changeType="positive"
          icon={<MessageSquare size={20} />}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/15"
        />
        <StatsCard
          title="Read Rate"
          value={stats.messagesSent > 0 ? `${Math.round((stats.read / stats.messagesSent) * 100)}%` : '0%'}
          change={`${stats.read} read, ${stats.failed} failed`}
          changeType={stats.failed > 2 ? 'negative' : 'positive'}
          icon={<Eye size={20} />}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/15"
        />
      </div>

      {/* Pipeline Visualizer */}
      <PipelineVisualizer stats={stats} pipelineRunning={pipelineRunning} activeStage={activeStage} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Activity */}
        <div className="lg:col-span-2 glass-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-semibold text-sm">Weekly Pipeline Activity</h3>
              <p className="text-dark-400 text-xs mt-0.5">Leads scraped vs verified vs sent</p>
            </div>
            <TrendingUp size={16} className="text-brand-400" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} barGap={2}>
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Bar dataKey="scraped" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Scraped" />
              <Bar dataKey="verified" fill="#22c55e" radius={[4, 4, 0, 0]} name="Verified" />
              <Bar dataKey="sent" fill="#a855f7" radius={[4, 4, 0, 0]} name="Sent" />
              <Bar dataKey="delivered" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Delivered" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* City Distribution */}
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-semibold text-sm">City Distribution</h3>
              <p className="text-dark-400 text-xs mt-0.5">Leads by location</p>
            </div>
            <Globe size={16} className="text-blue-400" />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={cityDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3}>
                {cityDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {cityDistribution.map(c => (
              <div key={c.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c.fill }} />
                <span className="text-[10px] text-dark-400">{c.name}</span>
                <span className="text-[10px] text-dark-300 ml-auto">{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Activity */}
      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-white font-semibold text-sm">24h Message Activity</h3>
            <p className="text-dark-400 text-xs mt-0.5">Outbound messages and responses timeline</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={hourlyActivity}>
            <XAxis dataKey="hour" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
            <Area type="monotone" dataKey="messages" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeWidth={2} name="Sent" />
            <Area type="monotone" dataKey="responses" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={2} name="Responses" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Activity Feed */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="text-white font-semibold text-sm mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { icon: <Search size={14} />, color: 'text-blue-400', bg: 'bg-blue-500/15', text: 'Scraped 12 leads from "Software Houses in Lahore"', time: '2 min ago' },
            { icon: <UserCheck size={14} />, color: 'text-brand-400', bg: 'bg-brand-500/15', text: '9 mobile numbers classified & normalized to 923XX format', time: '3 min ago' },
            { icon: <AlertTriangle size={14} />, color: 'text-amber-400', bg: 'bg-amber-500/15', text: '3 landline numbers filtered (PTCL) — skipped for WhatsApp', time: '3 min ago' },
            { icon: <MessageSquare size={14} />, color: 'text-purple-400', bg: 'bg-purple-500/15', text: 'Dispatched 7 personalized messages with CV attachment', time: '5 min ago' },
            { icon: <CheckCheck size={14} />, color: 'text-brand-400', bg: 'bg-brand-500/15', text: '5 messages delivered, 3 read — 43% read rate', time: '8 min ago' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 group">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${item.bg}`}>
                <span className={item.color}>{item.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-dark-200 group-hover:text-white transition-colors">{item.text}</p>
                <p className="text-[10px] text-dark-500 mt-0.5">{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
