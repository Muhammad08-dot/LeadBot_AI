import { Lead, SearchQuery, WhatsAppMessage, PipelineStats } from './types';

const cities = ['Lahore', 'Faisalabad', 'Islamabad', 'Karachi', 'Rawalpindi'];
const companyNames = [
  'TechVision Solutions', 'CodeCraft Systems', 'PixelForge Studios', 'NexGen Software',
  'ByteWise Technologies', 'CloudPeak Labs', 'DataStream Analytics', 'InnoTech Pakistan',
  'DevSphere Solutions', 'AlphaCode Software', 'ZenithTech Corp', 'CyberNest Labs',
  'QuantumBit Solutions', 'ProLogic Systems', 'SwiftDev Technologies', 'OmniSoft Solutions',
  'DigiCraft Labs', 'CoreStack Technologies', 'BrightNode Software', 'FusionTech Pvt Ltd',
  'AgileMinds Pakistan', 'NetSol Technologies', 'Systems Limited', 'Arbisoft',
  'VentureDive', 'Tkxel', 'Folio3 Software', 'Techlogix',
  'i2c Inc', 'Netsol Technologies', 'Bentley Systems Pak', 'Confiz Limited',
];

const statuses: Lead['status'][] = ['scraped', 'processing', 'verified', 'sent', 'delivered', 'read', 'failed'];
const categories: Lead['category'][] = ['mobile', 'landline', 'unknown'];

function randomPhone(cat: 'mobile' | 'landline' | 'unknown'): string {
  if (cat === 'mobile') {
    const prefixes = ['0300', '0301', '0302', '0311', '0312', '0321', '0331', '0333', '0345'];
    return `${prefixes[Math.floor(Math.random() * prefixes.length)]}${Math.floor(1000000 + Math.random() * 9000000)}`;
  }
  if (cat === 'landline') {
    const areaCodes = ['042', '041', '051', '021'];
    return `${areaCodes[Math.floor(Math.random() * areaCodes.length)]}-${Math.floor(1000000 + Math.random() * 9000000)}`;
  }
  return 'N/A';
}

function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  if (cleaned.startsWith('03')) {
    return '92' + cleaned.substring(1);
  }
  if (cleaned.startsWith('923')) {
    return cleaned;
  }
  return cleaned;
}

export function generateLeads(count: number = 32): Lead[] {
  return Array.from({ length: count }, (_, i) => {
    const cat = categories[Math.floor(Math.random() * 2)]; // mostly mobile/landline
    const phone = randomPhone(cat);
    const city = cities[Math.floor(Math.random() * cities.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    return {
      id: `lead-${i + 1}`,
      name: companyNames[i % companyNames.length],
      website: `https://${companyNames[i % companyNames.length].toLowerCase().replace(/\s+/g, '')}.com`,
      phone,
      normalizedPhone: cat === 'mobile' ? normalizePhone(phone) : phone,
      address: `${Math.floor(1 + Math.random() * 200)} Main Boulevard, ${city}`,
      rating: parseFloat((3 + Math.random() * 2).toFixed(1)),
      category: cat,
      status,
      city,
      scrapedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      messageStatus: status === 'sent' ? 'sent' : status === 'delivered' ? 'delivered' : status === 'read' ? 'read' : status === 'failed' ? 'failed' : undefined,
    };
  });
}

export function generateSearchQueries(): SearchQuery[] {
  return cities.map((city, i) => ({
    query: `Software Houses in ${city}`,
    location: city,
    status: i === 0 ? 'completed' : i === 1 ? 'completed' : i === 2 ? 'running' : 'idle',
    resultsCount: i < 2 ? Math.floor(8 + Math.random() * 15) : 0,
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
  }));
}

export function generateMessages(leads: Lead[]): WhatsAppMessage[] {
  return leads
    .filter(l => l.category === 'mobile' && ['sent', 'delivered', 'read', 'failed'].includes(l.status))
    .map((lead) => ({
      id: `msg-${lead.id}`,
      leadId: lead.id,
      leadName: lead.name,
      phone: lead.normalizedPhone,
      message: `Hi ${lead.name}! 👋\n\nI hope this message finds you well. I'm reaching out because I specialize in [Your Service] and noticed your company's impressive work in the tech space.\n\nI'd love to explore how we could collaborate. I've attached my portfolio/CV for your reference.\n\nLooking forward to connecting!\n\nBest regards`,
      attachmentUrl: 'https://drive.google.com/file/d/your-cv-id/view',
      status: lead.status === 'sent' ? 'sent' : lead.status === 'delivered' ? 'delivered' : lead.status === 'read' ? 'read' : 'failed',
      sentAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
      deliveredAt: ['delivered', 'read'].includes(lead.status) ? new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000).toISOString() : undefined,
      readAt: lead.status === 'read' ? new Date(Date.now() - Math.random() * 6 * 60 * 60 * 1000).toISOString() : undefined,
    }));
}

export function generatePipelineStats(leads: Lead[]): PipelineStats {
  return {
    totalScraped: leads.length,
    processed: leads.filter(l => l.status !== 'scraped').length,
    verified: leads.filter(l => !['scraped', 'processing'].includes(l.status)).length,
    messagesSent: leads.filter(l => ['sent', 'delivered', 'read'].includes(l.status)).length,
    delivered: leads.filter(l => ['delivered', 'read'].includes(l.status)).length,
    read: leads.filter(l => l.status === 'read').length,
    failed: leads.filter(l => l.status === 'failed').length,
  };
}

export const chartData = [
  { day: 'Mon', scraped: 12, verified: 9, sent: 7, delivered: 5 },
  { day: 'Tue', scraped: 18, verified: 14, sent: 11, delivered: 8 },
  { day: 'Wed', scraped: 15, verified: 12, sent: 10, delivered: 7 },
  { day: 'Thu', scraped: 22, verified: 18, sent: 15, delivered: 12 },
  { day: 'Fri', scraped: 28, verified: 22, sent: 18, delivered: 14 },
  { day: 'Sat', scraped: 10, verified: 8, sent: 6, delivered: 4 },
  { day: 'Sun', scraped: 5, verified: 4, sent: 3, delivered: 2 },
];

export const cityDistribution = [
  { name: 'Lahore', value: 35, fill: '#22c55e' },
  { name: 'Karachi', value: 28, fill: '#3b82f6' },
  { name: 'Islamabad', value: 20, fill: '#a855f7' },
  { name: 'Faisalabad', value: 12, fill: '#f59e0b' },
  { name: 'Rawalpindi', value: 5, fill: '#ef4444' },
];

export const hourlyActivity = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  messages: Math.floor(Math.random() * 8),
  responses: Math.floor(Math.random() * 3),
}));
