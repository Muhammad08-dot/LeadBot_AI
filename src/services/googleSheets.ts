// Google Sheets Integration Service
// Connects to a Google Apps Script Web App endpoint

export interface SheetLead {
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
  messageStatus?: string;
}

// Configuration - persisted in localStorage
let APPS_SCRIPT_URL = localStorage.getItem('googleAppsScriptUrl') || 'https://script.google.com/macros/s/AKfycbyA1536vUyIVPNdDZkt7rsJ0pHrAKY1-eXd_IzDDMSLvgqalnmGgSSTye9AiF1kKKJp/exec';

export const setAppsScriptUrl = (url: string) => {
  APPS_SCRIPT_URL = url.trim();
  localStorage.setItem('googleAppsScriptUrl', APPS_SCRIPT_URL);
};

export const getAppsScriptUrl = () => APPS_SCRIPT_URL;

// Fetch all leads from Google Sheets
export const fetchLeads = async (): Promise<SheetLead[]> => {
  if (!APPS_SCRIPT_URL) {
    throw new Error('Google Apps Script URL not configured');
  }

  try {
    const response = await fetch(`${APPS_SCRIPT_URL}?action=getLeads`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    // Parse and normalize the leads data
    const leads = (data.leads || []).map((lead: Record<string, unknown>) => ({
      id: String(lead.id || ''),
      name: String(lead.name || ''),
      website: String(lead.website || ''),
      phone: String(lead.phone || ''),
      normalizedPhone: String(lead.normalizedPhone || ''),
      address: String(lead.address || ''),
      rating: Number(lead.rating) || 0,
      category: (lead.category as SheetLead['category']) || 'unknown',
      status: (lead.status as SheetLead['status']) || 'scraped',
      city: String(lead.city || ''),
      scrapedAt: String(lead.scrapedAt || new Date().toISOString()),
      messageStatus: lead.messageStatus ? String(lead.messageStatus) : undefined,
    }));

    return leads;
  } catch (error) {
    console.error('Error fetching leads:', error);
    throw error;
  }
};

// Add a new lead (with upsert logic - handled by Apps Script)
export const addLead = async (lead: Omit<SheetLead, 'id'>): Promise<SheetLead> => {
  if (!APPS_SCRIPT_URL) {
    throw new Error('Google Apps Script URL not configured');
  }

  try {
    // For POST requests, we use no-cors mode due to Apps Script limitations
    // The actual response won't be readable, but the data will be saved
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'addLead',
        lead: {
          ...lead,
          scrapedAt: lead.scrapedAt || new Date().toISOString(),
        },
      }),
    });

    // Return the lead with a generated ID (actual ID is set by Apps Script)
    return {
      ...lead,
      id: `lead-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
  } catch (error) {
    console.error('Error adding lead:', error);
    throw error;
  }
};

// Add multiple leads (batch insert)
export const addLeads = async (leads: Omit<SheetLead, 'id'>[]): Promise<number> => {
  if (!APPS_SCRIPT_URL) {
    throw new Error('Google Apps Script URL not configured');
  }

  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'addLeads',
        leads: leads.map(lead => ({
          ...lead,
          scrapedAt: lead.scrapedAt || new Date().toISOString(),
        })),
      }),
    });

    return leads.length;
  } catch (error) {
    console.error('Error adding leads:', error);
    throw error;
  }
};

// Update lead status
export const updateLeadStatus = async (
  id: string,
  status: SheetLead['status'],
  messageStatus?: string
): Promise<boolean> => {
  if (!APPS_SCRIPT_URL) {
    throw new Error('Google Apps Script URL not configured');
  }

  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'updateStatus',
        id,
        status,
        messageStatus,
      }),
    });

    return true;
  } catch (error) {
    console.error('Error updating lead status:', error);
    throw error;
  }
};

// Delete a lead
export const deleteLead = async (id: string): Promise<boolean> => {
  if (!APPS_SCRIPT_URL) {
    throw new Error('Google Apps Script URL not configured');
  }

  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'deleteLead',
        id,
      }),
    });

    return true;
  } catch (error) {
    console.error('Error deleting lead:', error);
    throw error;
  }
};

// Check if connection is configured
export const isConfigured = (): boolean => {
  return !!APPS_SCRIPT_URL && APPS_SCRIPT_URL.includes('script.google.com');
};

// Test connection to the Apps Script
export const testConnection = async (): Promise<boolean> => {
  if (!APPS_SCRIPT_URL) {
    return false;
  }

  try {
    const response = await fetch(`${APPS_SCRIPT_URL}?action=ping`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    return data.status === 'ok';
  } catch (error) {
    console.error('Connection test failed:', error);
    return false;
  }
};

// Utility: Format phone number for display
export const formatPhone = (phone: string): string => {
  if (!phone || phone === 'N/A') return 'N/A';
  
  // Remove non-digits
  const digits = phone.replace(/\D/g, '');
  
  // Format based on length
  if (digits.length === 11 && digits.startsWith('03')) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  if (digits.length === 12 && digits.startsWith('92')) {
    return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  
  return phone;
};

// Utility: Normalize phone number to international format
export const normalizePhone = (phone: string): string => {
  if (!phone) return 'N/A';
  
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  
  // 03XXXXXXXXX → 923XXXXXXXXX
  if (cleaned.startsWith('03') && cleaned.length === 11) {
    return '92' + cleaned.substring(1);
  }
  
  // Already international format
  if (cleaned.startsWith('923') && cleaned.length === 12) {
    return cleaned;
  }
  
  return cleaned;
};

// Utility: Classify phone number type
export const classifyPhone = (phone: string): 'mobile' | 'landline' | 'unknown' => {
  if (!phone || phone === 'N/A' || phone === '') return 'unknown';
  
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  
  // Mobile patterns: 03XX, 923XX
  if (/^(03|923)\d{9}$/.test(cleaned)) {
    return 'mobile';
  }
  
  // Landline/PTCL patterns: 0XX-XXXXXXX
  if (/^0[2-9]\d{8,9}$/.test(cleaned)) {
    return 'landline';
  }
  
  return 'unknown';
};
