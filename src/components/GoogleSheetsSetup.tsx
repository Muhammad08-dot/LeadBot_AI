import { useState } from 'react';
import { Database, CheckCircle2, XCircle, Loader2, Copy, ExternalLink, AlertTriangle, FileCode, Rocket } from 'lucide-react';

interface Props {
  appsScriptUrl: string;
  connected: boolean;
  onConfigure: (url: string) => Promise<boolean>;
  onTest: () => Promise<boolean>;
}

const APPS_SCRIPT_CODE = `// ============================================
// LeadBot AI - Google Sheets Backend API
// ============================================

const SHEET_NAME = 'Leads';

// Handle GET requests
function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'ping') {
    return jsonResponse({ status: 'ok', timestamp: new Date().toISOString() });
  }
  
  if (action === 'getLeads') {
    return jsonResponse({ leads: getLeads() });
  }
  
  return jsonResponse({ error: 'Unknown action', availableActions: ['ping', 'getLeads'] });
}

// Handle POST requests
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    switch (action) {
      case 'addLead':
        return jsonResponse({ success: true, lead: addLead(data.lead) });
      case 'addLeads':
        return jsonResponse({ success: true, count: addLeads(data.leads) });
      case 'updateStatus':
        return jsonResponse({ success: updateStatus(data.id, data.status, data.messageStatus) });
      case 'deleteLead':
        return jsonResponse({ success: deleteLead(data.id) });
      default:
        return jsonResponse({ error: 'Unknown action' });
    }
  } catch (error) {
    return jsonResponse({ error: error.toString() });
  }
}

// Get all leads from the sheet
function getLeads() {
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  
  if (data.length <= 1) return [];
  
  const headers = data[0];
  const leads = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;
    
    const lead = {};
    headers.forEach((header, index) => {
      lead[header] = row[index] !== undefined ? row[index] : '';
    });
    leads.push(lead);
  }
  
  return leads;
}

// Add a single lead with upsert
function addLead(lead) {
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  lead.id = lead.id || 'lead-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  lead.scrapedAt = lead.scrapedAt || new Date().toISOString();
  
  const nameIdx = headers.indexOf('name');
  const websiteIdx = headers.indexOf('website');
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][nameIdx] === lead.name && data[i][websiteIdx] === lead.website) {
      const row = headers.map(h => lead[h] !== undefined ? lead[h] : '');
      sheet.getRange(i + 1, 1, 1, headers.length).setValues([row]);
      return lead;
    }
  }
  
  const row = headers.map(h => lead[h] !== undefined ? lead[h] : '');
  sheet.appendRow(row);
  return lead;
}

// Add multiple leads
function addLeads(leads) {
  let count = 0;
  leads.forEach(lead => {
    addLead(lead);
    count++;
  });
  return count;
}

// Update lead status
function updateStatus(id, status, messageStatus) {
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  const idIdx = headers.indexOf('id');
  const statusIdx = headers.indexOf('status');
  const msgStatusIdx = headers.indexOf('messageStatus');
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][idIdx] === id) {
      if (statusIdx >= 0) sheet.getRange(i + 1, statusIdx + 1).setValue(status);
      if (messageStatus && msgStatusIdx >= 0) sheet.getRange(i + 1, msgStatusIdx + 1).setValue(messageStatus);
      return true;
    }
  }
  return false;
}

// Delete a lead
function deleteLead(id) {
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idIdx = headers.indexOf('id');
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][idIdx] === id) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

// Get or create sheet with headers
function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    const headers = ['id', 'name', 'website', 'phone', 'normalizedPhone', 'address', 'rating', 'category', 'status', 'city', 'scrapedAt', 'messageStatus'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  
  return sheet;
}

// JSON response helper
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}`;

export default function GoogleSheetsSetup({ appsScriptUrl, connected, onConfigure, onTest }: Props) {
  const [url, setUrl] = useState(appsScriptUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [showInstructions, setShowInstructions] = useState(!appsScriptUrl);
  const [copied, setCopied] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const handleSave = async () => {
    setTesting(true);
    setTestResult(null);
    const success = await onConfigure(url);
    setTestResult(success ? 'success' : 'error');
    setTesting(false);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const success = await onTest();
    setTestResult(success ? 'success' : 'error');
    setTesting(false);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const SHEET_URL = "https://docs.google.com/spreadsheets/d/1OGtbyw-k2W14Qq9W-0IFnkZj2oyz6OYMEF4VOLT74mc/edit";

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className={`glass-card rounded-xl p-4 border ${connected ? 'border-brand-500/30' : 'border-amber-500/30'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${connected ? 'bg-brand-500/15' : 'bg-amber-500/15'}`}>
            <Database size={20} className={connected ? 'text-brand-400' : 'text-amber-400'} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white">Google Sheets Backend</p>
            <p className={`text-xs ${connected ? 'text-brand-400' : 'text-amber-400'}`}>
              {connected ? '✓ Connected & Syncing Data' : '⚠ Setup Required — Follow steps below'}
            </p>
          </div>
          {connected && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-500/15 border border-brand-500/30">
              <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              <span className="text-xs text-brand-400 font-medium">Live</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Link to Sheet */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-dark-400 mb-1">Your Google Sheet</p>
            <code className="text-xs text-brand-300 font-mono">1OGtbyw-k2W14Qq9W-0IFnkZj2oyz6OYMEF4VOLT74mc</code>
          </div>
          <a
            href={SHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-500 text-white text-xs font-medium hover:bg-brand-600 transition-all"
          >
            <ExternalLink size={14} />
            Open Sheet
          </a>
        </div>
      </div>

      {/* URL Configuration */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="text-white font-semibold text-sm mb-3">Web App URL (from Step 4)</h3>
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec"
            className="flex-1 bg-dark-800/80 border border-dark-600/50 rounded-lg px-3 py-2.5 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-brand-500/50 transition-all font-mono text-xs"
          />
          <button
            onClick={handleTest}
            disabled={!url || testing}
            className="px-4 py-2.5 rounded-lg bg-dark-800 border border-dark-600/50 text-dark-300 text-xs font-medium hover:text-white hover:border-dark-500 transition-all disabled:opacity-50"
          >
            {testing ? <Loader2 size={14} className="animate-spin" /> : 'Test'}
          </button>
          <button
            onClick={handleSave}
            disabled={!url || testing}
            className="px-4 py-2.5 rounded-lg bg-brand-500 text-white text-xs font-medium hover:bg-brand-600 transition-all disabled:opacity-50 flex items-center gap-1.5"
          >
            {testing ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            Connect
          </button>
        </div>
        
        {testResult && (
          <div className={`mt-3 flex items-center gap-2 text-xs ${testResult === 'success' ? 'text-brand-400' : 'text-red-400'}`}>
            {testResult === 'success' ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            {testResult === 'success' ? 'Connection successful! Your data will now sync.' : 'Connection failed. Make sure you deployed with "Anyone" access.'}
          </div>
        )}
      </div>

      {/* Setup Instructions */}
      <div className="glass-card rounded-xl p-5">
        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="w-full flex items-center justify-between text-left"
        >
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <Rocket size={16} className="text-amber-400" />
            Setup Instructions (One-Time)
          </h3>
          <span className="text-xs text-brand-400 px-2 py-1 rounded bg-brand-500/10">{showInstructions ? 'Hide' : 'Show Steps'}</span>
        </button>

        {showInstructions && (
          <div className="mt-4 space-y-4">
            {/* Step Tabs */}
            <div className="flex gap-1">
              {[1, 2, 3, 4].map(step => (
                <button
                  key={step}
                  onClick={() => setCurrentStep(step)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                    currentStep === step
                      ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                      : 'bg-dark-800/50 text-dark-400 border border-dark-700/30 hover:text-white'
                  }`}
                >
                  Step {step}
                </button>
              ))}
            </div>

            {/* Step Content */}
            <div className="p-4 rounded-lg bg-dark-900/60 border border-dark-700/30 min-h-[200px]">
              {currentStep === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-brand-400 font-medium">
                    <span className="w-6 h-6 rounded-full bg-brand-500/20 flex items-center justify-center text-xs">1</span>
                    Open Apps Script Editor
                  </div>
                  <ol className="space-y-2 text-xs text-dark-300 ml-8">
                    <li>1. Click the button below to open your Google Sheet</li>
                    <li>2. In the menu, click <strong className="text-white">Extensions</strong></li>
                    <li>3. Select <strong className="text-white">Apps Script</strong></li>
                  </ol>
                  <a
                    href={SHEET_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 transition-all ml-8 mt-2"
                  >
                    <ExternalLink size={14} />
                    Open Google Sheet
                  </a>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-brand-400 font-medium">
                    <span className="w-6 h-6 rounded-full bg-brand-500/20 flex items-center justify-center text-xs">2</span>
                    Paste the Backend Code
                  </div>
                  <ol className="space-y-2 text-xs text-dark-300 ml-8">
                    <li>1. Delete any existing code in the editor</li>
                    <li>2. Click the button below to copy the code</li>
                    <li>3. Paste it into the Apps Script editor (Ctrl+V)</li>
                    <li>4. Press <strong className="text-white">Ctrl+S</strong> to save</li>
                  </ol>
                  <button
                    onClick={copyCode}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ml-8 mt-2 ${
                      copied
                        ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                        : 'bg-purple-500 text-white hover:bg-purple-600'
                    }`}
                  >
                    {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied to Clipboard!' : 'Copy Backend Code'}
                  </button>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-brand-400 font-medium">
                    <span className="w-6 h-6 rounded-full bg-brand-500/20 flex items-center justify-center text-xs">3</span>
                    Deploy as Web App
                  </div>
                  <ol className="space-y-2 text-xs text-dark-300 ml-8">
                    <li>1. Click <strong className="text-white">Deploy</strong> → <strong className="text-white">New deployment</strong></li>
                    <li>2. Click the ⚙️ gear icon, select <strong className="text-white">Web app</strong></li>
                    <li>3. Set "Who has access" to <strong className="text-amber-400">Anyone</strong></li>
                    <li>4. Click <strong className="text-white">Deploy</strong></li>
                    <li>5. Click <strong className="text-white">Authorize access</strong> and allow permissions</li>
                  </ol>
                  <div className="ml-8 mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                      <p className="text-[11px] text-amber-300">
                        <strong>Important:</strong> You must select "Anyone" for access, not "Anyone with Google account"
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-brand-400 font-medium">
                    <span className="w-6 h-6 rounded-full bg-brand-500/20 flex items-center justify-center text-xs">4</span>
                    Copy URL & Connect
                  </div>
                  <ol className="space-y-2 text-xs text-dark-300 ml-8">
                    <li>1. After deploying, you'll see a <strong className="text-white">Web app URL</strong></li>
                    <li>2. It looks like: <code className="text-brand-300 bg-dark-800 px-1 rounded">https://script.google.com/macros/s/.../exec</code></li>
                    <li>3. Copy this URL</li>
                    <li>4. Paste it in the field above and click <strong className="text-brand-400">Connect</strong></li>
                  </ol>
                  <div className="ml-8 mt-3 p-3 rounded-lg bg-brand-500/10 border border-brand-500/20">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-brand-400 flex-shrink-0 mt-0.5" />
                      <p className="text-[11px] text-brand-300">
                        <strong>Done!</strong> Once connected, all your leads will be saved to Google Sheets automatically.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Code Preview */}
            {currentStep === 2 && (
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-dark-400 flex items-center gap-1.5">
                    <FileCode size={12} />
                    Code Preview (scroll to see all)
                  </p>
                </div>
                <pre className="bg-dark-900/80 border border-dark-700/30 rounded-lg p-4 overflow-auto max-h-64 text-[10px] text-dark-300 font-mono">
                  {APPS_SCRIPT_CODE}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
