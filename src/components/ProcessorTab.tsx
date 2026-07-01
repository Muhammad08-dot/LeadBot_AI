import { useState } from 'react';
import { Cpu, Smartphone, Phone, ArrowRight, CheckCircle2, XCircle, Zap, Code2, Filter } from 'lucide-react';
import { Lead } from '../types';

interface Props {
  leads: Lead[];
}

export default function ProcessorTab({ leads }: Props) {
  const [selectedDemo, setSelectedDemo] = useState(0);

  const mobileLeads = leads.filter(l => l.category === 'mobile');
  const landlineLeads = leads.filter(l => l.category === 'landline');
  const unknownLeads = leads.filter(l => l.category === 'unknown');

  const demoTransforms = [
    { raw: '0300-1234567', cleaned: '03001234567', normalized: '923001234567', category: 'mobile', valid: true },
    { raw: '+92 312 456 7890', cleaned: '923124567890', normalized: '923124567890', category: 'mobile', valid: true },
    { raw: '042-35761234', cleaned: '04235761234', normalized: '04235761234', category: 'landline', valid: false },
    { raw: '(0321) 987-6543', cleaned: '03219876543', normalized: '923219876543', category: 'mobile', valid: true },
    { raw: '', cleaned: 'N/A', normalized: 'N/A', category: 'unknown', valid: false },
    { raw: '051-2345678', cleaned: '0512345678', normalized: '0512345678', category: 'landline', valid: false },
    { raw: '923331234567', cleaned: '923331234567', normalized: '923331234567', category: 'mobile', valid: true },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">ML Processing & Feature Engineering</h2>
        <p className="text-dark-400 text-sm mt-1">Intelligent data cleaning, classification, and normalization layer</p>
      </div>

      {/* Classification Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center">
              <Smartphone size={20} className="text-brand-400" />
            </div>
            <div>
              <p className="text-xs text-dark-400">Mobile / WhatsApp Ready</p>
              <p className="text-2xl font-bold text-brand-400">{mobileLeads.length}</p>
            </div>
          </div>
          <div className="w-full bg-dark-800 rounded-full h-2">
            <div className="bg-brand-500 h-2 rounded-full transition-all" style={{ width: `${(mobileLeads.length / leads.length) * 100}%` }} />
          </div>
          <p className="text-xs text-dark-500 mt-2">Patterns: 03XX, +923XX, 923XX</p>
        </div>

        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
              <Phone size={20} className="text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-dark-400">Landline / PTCL (Filtered)</p>
              <p className="text-2xl font-bold text-amber-400">{landlineLeads.length}</p>
            </div>
          </div>
          <div className="w-full bg-dark-800 rounded-full h-2">
            <div className="bg-amber-500 h-2 rounded-full transition-all" style={{ width: `${(landlineLeads.length / leads.length) * 100}%` }} />
          </div>
          <p className="text-xs text-dark-500 mt-2">Patterns: 042-XX, 051-XX, 021-XX</p>
        </div>

        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
              <XCircle size={20} className="text-red-400" />
            </div>
            <div>
              <p className="text-xs text-dark-400">Unknown / Missing</p>
              <p className="text-2xl font-bold text-red-400">{unknownLeads.length}</p>
            </div>
          </div>
          <div className="w-full bg-dark-800 rounded-full h-2">
            <div className="bg-red-500 h-2 rounded-full transition-all" style={{ width: `${(unknownLeads.length / leads.length) * 100}%` }} />
          </div>
          <p className="text-xs text-dark-500 mt-2">Fallback to "N/A" — Error handled</p>
        </div>
      </div>

      {/* Processing Pipeline Demo */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <Zap size={16} className="text-brand-400" />
          Live Transformation Pipeline
        </h3>
        
        <div className="space-y-3">
          {demoTransforms.map((item, i) => (
            <button
              key={i}
              onClick={() => setSelectedDemo(i)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
                selectedDemo === i
                  ? 'bg-dark-800/60 border border-brand-500/30'
                  : 'bg-dark-800/30 border border-dark-700/20 hover:border-dark-600/40'
              }`}
            >
              {/* Step 1: Raw Input */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-0.5">Raw Input</p>
                <code className="text-xs text-red-300 font-mono">{item.raw || '(empty)'}</code>
              </div>

              <ArrowRight size={14} className="text-dark-600 flex-shrink-0" />

              {/* Step 2: Cleaned */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-0.5">Regex Cleaned</p>
                <code className="text-xs text-amber-300 font-mono">{item.cleaned}</code>
              </div>

              <ArrowRight size={14} className="text-dark-600 flex-shrink-0" />

              {/* Step 3: Normalized */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-0.5">Normalized</p>
                <code className="text-xs text-brand-300 font-mono">{item.normalized}</code>
              </div>

              {/* Classification Badge */}
              <div className={`px-2.5 py-1 rounded-md text-[10px] font-medium uppercase tracking-wider flex-shrink-0 ${
                item.category === 'mobile'
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                  : item.category === 'landline'
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    : 'bg-red-500/15 text-red-400 border border-red-500/30'
              }`}>
                {item.category}
              </div>

              {/* Valid for WhatsApp */}
              <div className="flex-shrink-0">
                {item.valid ? (
                  <CheckCircle2 size={18} className="text-brand-400" />
                ) : (
                  <XCircle size={18} className="text-dark-500" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Code Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
            <Code2 size={16} className="text-blue-400" />
            Regex Sanitization Engine
          </h3>
          <pre className="text-[11px] text-dark-300 font-mono bg-dark-900/60 rounded-lg p-4 overflow-x-auto">
{`// Step 1: Remove structural noise
function sanitize(raw) {
  return raw
    .replace(/[\\s\\-\\(\\)\\+]/g, '')  // Strip spaces, dashes, parens
    .replace(/^0{2,}/, '0')            // Fix double zeros
    .trim();
}

// Step 2: Classify lead type
function classify(phone) {
  if (!phone || phone === '') return 'unknown';
  
  const cleaned = sanitize(phone);
  
  // Mobile patterns: 03XX, 923XX
  if (/^(03|923)\\d{9}$/.test(cleaned)) {
    return 'mobile';
  }
  
  // Landline/PTCL patterns
  if (/^0[2-9]\\d/.test(cleaned)) {
    return 'landline';
  }
  
  return 'unknown';
}`}
          </pre>
        </div>

        <div className="glass-card rounded-xl p-6">
          <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
            <Filter size={16} className="text-purple-400" />
            Normalization & Validation
          </h3>
          <pre className="text-[11px] text-dark-300 font-mono bg-dark-900/60 rounded-lg p-4 overflow-x-auto">
{`// Step 3: Normalize to international format
function normalize(phone) {
  const cleaned = sanitize(phone);
  
  // 03XXXXXXXXX → 923XXXXXXXXX
  if (cleaned.startsWith('03')) {
    return '92' + cleaned.substring(1);
  }
  
  // Already international
  if (cleaned.startsWith('923')) {
    return cleaned;
  }
  
  return cleaned; // Landline - no transform
}

// Step 4: Error fallback handling
function safeProcess(lead) {
  return {
    phone: lead.phone || 'N/A',
    website: lead.website || 'N/A',
    name: lead.name || 'Unknown Company',
    normalized: lead.phone 
      ? normalize(lead.phone) 
      : 'N/A'
  };
}`}
          </pre>
        </div>
      </div>

      {/* Processing Results Table */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <Cpu size={16} className="text-brand-400" />
            Processed Leads Output
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-dark-400">{leads.length} total</span>
            <span className="text-xs text-brand-400">{mobileLeads.length} WhatsApp ready</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-700/30">
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Company</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Raw Phone</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Normalized</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3 pr-4">Category</th>
                <th className="text-left text-xs text-dark-400 font-medium pb-3">WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {leads.slice(0, 10).map((lead) => (
                <tr key={lead.id} className="border-b border-dark-800/30 hover:bg-dark-800/20">
                  <td className="py-2.5 pr-4 text-white text-xs font-medium">{lead.name}</td>
                  <td className="py-2.5 pr-4">
                    <code className="text-xs text-dark-400 font-mono">{lead.phone}</code>
                  </td>
                  <td className="py-2.5 pr-4">
                    <code className={`text-xs font-mono ${lead.category === 'mobile' ? 'text-brand-300' : 'text-dark-500'}`}>
                      {lead.normalizedPhone}
                    </code>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase ${
                      lead.category === 'mobile'
                        ? 'bg-brand-500/15 text-brand-400'
                        : lead.category === 'landline'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-red-500/15 text-red-400'
                    }`}>
                      {lead.category}
                    </span>
                  </td>
                  <td className="py-2.5">
                    {lead.category === 'mobile' ? (
                      <CheckCircle2 size={16} className="text-brand-400" />
                    ) : (
                      <XCircle size={16} className="text-dark-600" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
