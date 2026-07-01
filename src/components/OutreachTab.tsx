import { useState, useEffect } from 'react';
import { MessageSquare, Send, CheckCheck, Eye, XCircle, Clock, FileText, Link2, Play, Pause, AlertTriangle, Shield, Loader2 } from 'lucide-react';
import { Lead, WhatsAppMessage } from '../types';
import { getWhatsappApiUrl, getWhatsappApiKey } from '../services/settings';
import { sendWhatsAppMessage } from '../services/greenApi';

interface Props {
  leads: Lead[];
  updateStatus?: (id: string, status: Lead['status'], messageStatus?: string) => Promise<void>;
}

export default function OutreachTab({ leads, updateStatus }: Props) {
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [messageTemplate, setMessageTemplate] = useState(
    `Hi {{company_name}}! 👋\n\nI hope this message finds you well. I'm reaching out because I specialize in full-stack web development and noticed your company's impressive work in the tech space.\n\nI'd love to explore how we could collaborate. I've attached my portfolio/CV for your reference.\n\nLooking forward to connecting!\n\nBest regards`
  );
  const [cvUrl, setCvUrl] = useState('https://drive.google.com/file/d/your-cv-id/view');
  const [throttleMin, setThrottleMin] = useState(30);
  const [throttleMax, setThrottleMax] = useState(60);

  // Derive initial messages from leads
  useEffect(() => {
    const existingMessages: WhatsAppMessage[] = leads.map(lead => ({
      id: `msg-${lead.id}`,
      leadId: lead.id,
      leadName: lead.name,
      phone: lead.phone,
      message: messageTemplate.replace('{{company_name}}', lead.name).replace('{{city}}', lead.city).replace('{{website}}', lead.website),
      attachmentUrl: cvUrl,
      status: (lead.messageStatus as any) || (lead.status === 'verified' ? 'queued' : 'queued'),
      sentAt: lead.scrapedAt,
    }));
    setMessages(existingMessages);
  }, [leads, messageTemplate, cvUrl]);

  const totalSent = messages.filter(m => ['sent', 'delivered', 'read'].includes(m.status)).length;
  const totalDelivered = messages.filter(m => ['delivered', 'read'].includes(m.status)).length;
  const totalRead = messages.filter(m => m.status === 'read').length;
  const totalFailed = messages.filter(m => m.status === 'failed').length;

  const statusIcon = (status: string) => {
    switch (status) {
      case 'queued': return <Clock size={14} className="text-dark-500" />;
      case 'sending': return <Loader2 size={14} className="text-amber-400 animate-spin" />;
      case 'sent': return <Send size={14} className="text-blue-400" />;
      case 'delivered': return <CheckCheck size={14} className="text-brand-400" />;
      case 'read': return <Eye size={14} className="text-amber-400" />;
      case 'failed': return <XCircle size={14} className="text-red-400" />;
      default: return <Clock size={14} className="text-dark-500" />;
    }
  };

  const handleToggleCampaign = async () => {
    if (isRunning) {
      setIsRunning(false);
      return;
    }

    const apiUrl = getWhatsappApiUrl();
    const apiKey = getWhatsappApiKey();

    if (!apiUrl || !apiKey || apiKey.startsWith('gapi-')) {
      alert('Please configure a valid Green API URL and Key in Settings first.');
      return;
    }

    setIsRunning(true);
  };

  // Campaign background loop
  useEffect(() => {
    if (!isRunning) return;

    let isCancelled = false;

    const runCampaign = async () => {
      const apiUrl = getWhatsappApiUrl();
      const apiKey = getWhatsappApiKey();

      // Find next queued message
      const nextMessage = messages.find(m => m.status === 'queued');
      
      if (!nextMessage) {
        setIsRunning(false);
        return;
      }

      // Update to sending
      setMessages(prev => prev.map(m => m.id === nextMessage.id ? { ...m, status: 'sending' } : m));

      try {
        const fullMessage = `${nextMessage.message}\n\nCV/Portfolio: ${cvUrl}`;
        const success = await sendWhatsAppMessage(apiUrl, apiKey, nextMessage.phone, fullMessage);
        
        const newStatus = success ? 'delivered' : 'failed';
        setMessages(prev => prev.map(m => m.id === nextMessage.id ? { ...m, status: newStatus } : m));
        
        if (updateStatus) {
          await updateStatus(nextMessage.leadId, newStatus as any, newStatus);
        }
      } catch (error) {
        console.error('Failed to send message:', error);
        setMessages(prev => prev.map(m => m.id === nextMessage.id ? { ...m, status: 'failed' } : m));
        if (updateStatus) {
          await updateStatus(nextMessage.leadId, 'failed', 'failed');
        }
      }

      if (isCancelled) return;

      // Wait random delay
      const delay = Math.floor(Math.random() * (throttleMax - throttleMin + 1) + throttleMin) * 1000;
      setTimeout(runCampaign, delay);
    };

    runCampaign();

    return () => {
      isCancelled = true;
    };
  }, [isRunning, messages, throttleMin, throttleMax, cvUrl, updateStatus]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">WhatsApp Outreach Engine</h2>
          <p className="text-dark-400 text-sm mt-1">Automated personalized messaging with CV/document delivery</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleCampaign}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              isRunning
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                : 'bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-500/20'
            }`}
          >
            {isRunning ? <><Pause size={16} /> Stop Campaign</> : <><Play size={16} /> Launch Campaign</>}
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Queued', value: messages.filter(m => m.status === 'queued').length, icon: <Clock size={16} />, color: 'text-dark-400', bg: 'bg-dark-700/30' },
          { label: 'Sent', value: totalSent, icon: <Send size={16} />, color: 'text-blue-400', bg: 'bg-blue-500/15' },
          { label: 'Delivered', value: totalDelivered, icon: <CheckCheck size={16} />, color: 'text-brand-400', bg: 'bg-brand-500/15' },
          { label: 'Read', value: totalRead, icon: <Eye size={16} />, color: 'text-amber-400', bg: 'bg-amber-500/15' },
          { label: 'Failed', value: totalFailed, icon: <XCircle size={16} />, color: 'text-red-400', bg: 'bg-red-500/15' },
        ].map((stat, i) => (
          <div key={i} className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${stat.bg}`}>
                <span className={stat.color}>{stat.icon}</span>
              </div>
              <span className="text-xs text-dark-400">{stat.label}</span>
            </div>
            <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Anti-Spam & Throttle Config */}
      <div className="glass-card rounded-xl p-5 border-amber-500/20">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center flex-shrink-0">
            <Shield size={16} className="text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Anti-Spam Threshold Control</p>
            <p className="text-xs text-dark-400 mt-0.5">Randomized delays between messages to prevent account blacklisting</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-dark-400 mb-1.5 block">Min Delay (seconds)</label>
            <input
              type="number"
              value={throttleMin}
              onChange={(e) => setThrottleMin(Number(e.target.value))}
              className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-all"
            />
          </div>
          <div>
            <label className="text-xs text-dark-400 mb-1.5 block">Max Delay (seconds)</label>
            <input
              type="number"
              value={throttleMax}
              onChange={(e) => setThrottleMax(Number(e.target.value))}
              className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-all"
            />
          </div>
          <div className="flex items-end">
            <div className="w-full p-2 rounded-lg bg-dark-900/60 border border-dark-700/30">
              <p className="text-[10px] text-dark-500 uppercase tracking-wider">Current Strategy</p>
              <p className="text-xs text-amber-300 mt-1">Random {throttleMin}-{throttleMax}s delay between messages</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Message Template */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
            <MessageSquare size={16} className="text-brand-400" />
            Message Template
          </h3>
          <textarea
            value={messageTemplate}
            onChange={(e) => setMessageTemplate(e.target.value)}
            rows={10}
            className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg px-3 py-2.5 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-brand-500/50 transition-all resize-none font-mono"
          />
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[10px] text-dark-500">Dynamic Variables:</span>
            {['{{company_name}}', '{{city}}', '{{website}}'].map(v => (
              <code key={v} className="text-[10px] text-brand-300 bg-brand-500/10 px-1.5 py-0.5 rounded border border-brand-500/20">{v}</code>
            ))}
          </div>
        </div>

        {/* Attachment Config */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
            <FileText size={16} className="text-purple-400" />
            Document Attachment Pipeline
          </h3>
          
          <div className="mb-4">
            <label className="text-xs text-dark-400 mb-1.5 block">CV / Portfolio URL (PDF)</label>
            <div className="relative">
              <Link2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
              <input
                type="url"
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
                className="w-full bg-dark-800/80 border border-dark-600/50 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-purple-500/50 transition-all"
                placeholder="https://drive.google.com/file/..."
              />
            </div>
          </div>

          {/* Webhook Preview */}
          <div className="p-3 rounded-lg bg-dark-900/60 border border-dark-700/30">
            <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-2">Webhook Payload Preview</p>
            <pre className="text-[11px] text-dark-300 font-mono overflow-x-auto whitespace-pre">
{JSON.stringify({
  chatId: "923XXXXXXXXX@c.us",
  message: messageTemplate.substring(0, 80) + "...",
  urlFile: cvUrl,
  fileName: "Portfolio_CV.pdf",
  caption: "Please find my CV attached"
}, null, 2)}
            </pre>
          </div>

          <div className="mt-3 p-2.5 rounded-lg bg-dark-800/40 border border-dark-700/20">
            <div className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-dark-400">
                Gateway: HTTP POST to WhatsApp API (Green-API / Zoko / Self-hosted). The PDF will be natively downloaded by the recipient's messaging client.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Message Queue */}
      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <Send size={16} className="text-blue-400" />
            Message Dispatch Queue
          </h3>
          <span className="text-xs text-dark-400">{messages.length} messages</span>
        </div>

        <div className="space-y-2">
          {messages.slice(0, 12).map((msg) => (
            <div key={msg.id} className="flex items-center gap-4 p-3 rounded-lg bg-dark-800/30 border border-dark-700/20 hover:border-dark-600/30 transition-all">
              <div className="w-8 h-8 rounded-lg bg-dark-700/40 flex items-center justify-center flex-shrink-0">
                {statusIcon(msg.status)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-white font-medium">{msg.leadName}</p>
                  <code className="text-[10px] text-dark-500 font-mono">{msg.phone}</code>
                </div>
                <p className="text-xs text-dark-400 truncate mt-0.5">{msg.message.substring(0, 60)}...</p>
              </div>
              <div className="text-right flex-shrink-0">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium capitalize ${
                  msg.status === 'sent' ? 'bg-blue-500/15 text-blue-400' :
                  msg.status === 'delivered' ? 'bg-brand-500/15 text-brand-400' :
                  msg.status === 'read' ? 'bg-amber-500/15 text-amber-400' :
                  msg.status === 'failed' ? 'bg-red-500/15 text-red-400' :
                  'bg-dark-700/30 text-dark-400'
                }`}>
                  {msg.status}
                </span>
                <p className="text-[10px] text-dark-500 mt-1">{new Date(msg.sentAt).toLocaleTimeString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
