import { useState, useEffect, useCallback } from 'react';
import {
  fetchLeads,
  addLead,
  addLeads,
  updateLeadStatus,
  deleteLead,
  isConfigured,
  testConnection,
  setAppsScriptUrl,
  getAppsScriptUrl,
  SheetLead,
} from '../services/googleSheets';

interface UseGoogleSheetsReturn {
  leads: SheetLead[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  configured: boolean;
  appsScriptUrl: string;
  refreshLeads: () => Promise<void>;
  addNewLead: (lead: Omit<SheetLead, 'id'>) => Promise<void>;
  addMultipleLeads: (leads: Omit<SheetLead, 'id'>[]) => Promise<void>;
  updateStatus: (id: string, status: SheetLead['status'], messageStatus?: string) => Promise<void>;
  removeLead: (id: string) => Promise<void>;
  configure: (url: string) => Promise<boolean>;
  testSheetConnection: () => Promise<boolean>;
}

export function useGoogleSheets(): UseGoogleSheetsReturn {
  const [leads, setLeads] = useState<SheetLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [configured, setConfigured] = useState(isConfigured());
  const [appsScriptUrl, setUrl] = useState(getAppsScriptUrl());

  const refreshLeads = useCallback(async () => {
    if (!isConfigured()) {
      setError('Google Apps Script URL not configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchLeads();
      setLeads(data);
      setConnected(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leads');
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const addNewLead = useCallback(async (lead: Omit<SheetLead, 'id'>) => {
    try {
      const newLead = await addLead(lead);
      setLeads((prev) => [...prev, newLead]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add lead');
      throw err;
    }
  }, []);

  const addMultipleLeads = useCallback(async (newLeads: Omit<SheetLead, 'id'>[]) => {
    try {
      await addLeads(newLeads);
      // Refresh to get the actual data from sheet
      await refreshLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add leads');
      throw err;
    }
  }, [refreshLeads]);

  const updateStatus = useCallback(
    async (id: string, status: SheetLead['status'], messageStatus?: string) => {
      try {
        await updateLeadStatus(id, status, messageStatus);
        setLeads((prev) =>
          prev.map((lead) =>
            lead.id === id ? { ...lead, status, messageStatus } : lead
          )
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update status');
        throw err;
      }
    },
    []
  );

  const removeLead = useCallback(async (id: string) => {
    try {
      await deleteLead(id);
      setLeads((prev) => prev.filter((lead) => lead.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete lead');
      throw err;
    }
  }, []);

  const configure = useCallback(async (url: string): Promise<boolean> => {
    setAppsScriptUrl(url);
    setUrl(url);
    setConfigured(true);

    // Test the connection
    const success = await testConnection();
    setConnected(success);

    if (success) {
      await refreshLeads();
    }

    return success;
  }, [refreshLeads]);

  const testSheetConnection = useCallback(async (): Promise<boolean> => {
    const success = await testConnection();
    setConnected(success);
    return success;
  }, []);

  // Initial load if configured
  useEffect(() => {
    if (configured) {
      refreshLeads();
    }
  }, [configured, refreshLeads]);

  return {
    leads,
    loading,
    error,
    connected,
    configured,
    appsScriptUrl,
    refreshLeads,
    addNewLead,
    addMultipleLeads,
    updateStatus,
    removeLead,
    configure,
    testSheetConnection,
  };
}
