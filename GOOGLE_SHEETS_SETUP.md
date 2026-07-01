# Google Sheets Backend Setup Guide

## Your Sheet ID
```
1OGtbyw-k2W14Qq9W-0IFnkZj2oyz6OYMEF4VOLT74mc
```

## Step-by-Step Setup

### Step 1: Open Apps Script
1. Go to your Google Sheet: https://docs.google.com/spreadsheets/d/1OGtbyw-k2W14Qq9W-0IFnkZj2oyz6OYMEF4VOLT74mc/edit
2. Click **Extensions** → **Apps Script**

### Step 2: Replace the Code
1. Delete any existing code in the editor
2. Copy and paste the ENTIRE code below:

```javascript
// ============================================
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
    if (!row[0]) continue; // Skip empty rows
    
    const lead = {};
    headers.forEach((header, index) => {
      lead[header] = row[index] !== undefined ? row[index] : '';
    });
    leads.push(lead);
  }
  
  return leads;
}

// Add a single lead with upsert (update if exists, insert if new)
function addLead(lead) {
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  // Generate ID if not provided
  lead.id = lead.id || 'lead-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  lead.scrapedAt = lead.scrapedAt || new Date().toISOString();
  
  // Check for duplicate (upsert by name + website)
  const nameIdx = headers.indexOf('name');
  const websiteIdx = headers.indexOf('website');
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][nameIdx] === lead.name && data[i][websiteIdx] === lead.website) {
      // Update existing row
      const row = headers.map(h => lead[h] !== undefined ? lead[h] : '');
      sheet.getRange(i + 1, 1, 1, headers.length).setValues([row]);
      return lead;
    }
  }
  
  // Insert new row
  const row = headers.map(h => lead[h] !== undefined ? lead[h] : '');
  sheet.appendRow(row);
  return lead;
}

// Add multiple leads (batch insert)
function addLeads(leads) {
  let count = 0;
  leads.forEach(lead => {
    addLead(lead);
    count++;
  });
  return count;
}

// Update lead status by ID
function updateStatus(id, status, messageStatus) {
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  const idIdx = headers.indexOf('id');
  const statusIdx = headers.indexOf('status');
  const msgStatusIdx = headers.indexOf('messageStatus');
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][idIdx] === id) {
      if (statusIdx >= 0) {
        sheet.getRange(i + 1, statusIdx + 1).setValue(status);
      }
      if (messageStatus && msgStatusIdx >= 0) {
        sheet.getRange(i + 1, msgStatusIdx + 1).setValue(messageStatus);
      }
      return true;
    }
  }
  return false;
}

// Delete a lead by ID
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

// Get existing sheet or create with headers
function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    const headers = [
      'id',
      'name', 
      'website', 
      'phone', 
      'normalizedPhone',
      'address', 
      'rating', 
      'category', 
      'status', 
      'city',
      'scrapedAt', 
      'messageStatus'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.getRange(1, 1, 1, headers.length).setBackground('#1e293b');
    sheet.getRange(1, 1, 1, headers.length).setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  
  return sheet;
}

// Helper: Return JSON response with CORS headers
function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### Step 3: Save the Project
1. Click **File** → **Save** (or Ctrl+S)
2. Name your project: "LeadBot API"

### Step 4: Deploy as Web App
1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Select **Web app**
4. Fill in:
   - **Description**: "LeadBot API v1"
   - **Execute as**: "Me"
   - **Who has access**: **Anyone**
5. Click **Deploy**
6. Click **Authorize access** and follow the prompts
7. **COPY THE WEB APP URL** (looks like: `https://script.google.com/macros/s/ABC123.../exec`)

### Step 5: Connect to LeadBot
1. Open the LeadBot app
2. Go to **Settings** (Configuration tab)
3. Paste your Web App URL in the "Apps Script Web App URL" field
4. Click **Save & Connect**

## Troubleshooting

### "Authorization required"
- Make sure you authorized the app in Step 4
- Try redeploying

### "Connection failed"  
- Check that "Who has access" is set to "Anyone"
- Make sure you copied the full URL ending in `/exec`

### Changes not showing?
- After editing the script, you must create a **New deployment** (not just save)
- Each deployment gets a new URL - update it in Settings

## Testing the API

You can test directly in your browser:
```
YOUR_WEB_APP_URL?action=ping
```

Should return:
```json
{"status":"ok","timestamp":"2024-..."}
```
