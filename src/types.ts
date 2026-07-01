export interface Lead {
  id: string;
  name: string;
  website: string;
  phone: string;
  normalizedPhone: string;
  address: string;
  rating: number;
  category: 'mobile' | 'landline' | 'unknown';
  status: 'scraped' | 'processing' | 'verified' | 'sent' | 'delivered' | 'read' | 'failed';
  city: string;
  scrapedAt: string;
  messageStatus?: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
}

export interface PipelineStats {
  totalScraped: number;
  processed: number;
  verified: number;
  messagesSent: number;
  delivered: number;
  read: number;
  failed: number;
}

export interface SearchQuery {
  query: string;
  location: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  resultsCount: number;
  timestamp: string;
}

export interface WhatsAppMessage {
  id: string;
  leadId: string;
  leadName: string;
  phone: string;
  message: string;
  attachmentUrl: string;
  status: 'queued' | 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  sentAt: string;
  deliveredAt?: string;
  readAt?: string;
}

export type TabId = 'dashboard' | 'progress' | 'database' | 'settings';
