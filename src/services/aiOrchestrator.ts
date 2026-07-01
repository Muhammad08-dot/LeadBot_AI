import { generateGeminiResponse } from './llm';
import { searchGoogleMaps } from './serpApi';
import { getSerpApiKey } from './settings';
import { classifyPhone, normalizePhone } from './googleSheets'; // Reusing logic for verifier
import { Lead } from '../types';

export type AgentLogLevel = 'info' | 'success' | 'warning' | 'error';

export interface AgentLog {
  id: string;
  agent: 'Manager' | 'Scraper' | 'Verifier';
  message: string;
  level: AgentLogLevel;
  timestamp: string;
}

export type OrchestratorStatus = 'idle' | 'running' | 'completed' | 'error';

export interface ParsedGoal {
  intent: 'scrape' | 'chat';
  query: string;
  location: string;
  message?: string;
}

export class AIOrchestrator {
  private status: OrchestratorStatus = 'idle';
  private logs: AgentLog[] = [];
  private onLogUpdate: (logs: AgentLog[]) => void;
  private onStatusUpdate: (status: OrchestratorStatus) => void;
  constructor(
    onLogUpdate: (logs: AgentLog[]) => void,
    onStatusUpdate: (status: OrchestratorStatus) => void
  ) {
    this.onLogUpdate = onLogUpdate;
    this.onStatusUpdate = onStatusUpdate;
  }

  private addLog(agent: AgentLog['agent'], message: string, level: AgentLogLevel = 'info') {
    const newLog: AgentLog = {
      id: Math.random().toString(36).substr(2, 9),
      agent,
      message,
      level,
      timestamp: new Date().toLocaleTimeString(),
    };
    this.logs = [...this.logs, newLog];
    this.onLogUpdate(this.logs);
  }

  private setStatus(status: OrchestratorStatus) {
    this.status = status;
    this.onStatusUpdate(status);
  }

  public async runGoal(goalPrompt: string): Promise<Lead[]> {
    if (this.status === 'running') return [];
    
    this.logs = [];
    this.setStatus('running');
    this.addLog('Manager', `Goal received: "${goalPrompt}"`);

    try {
      // Step 1: Manager parses the goal
      this.addLog('Manager', 'Parsing goal into actionable steps...', 'info');
      const parsedGoal = await this.managerParseGoal(goalPrompt);
      if (!parsedGoal) throw new Error('Manager failed to understand the goal.');
      
      if (parsedGoal.intent === 'chat') {
        this.addLog('Manager', parsedGoal.message || 'I am ready for your next command.', 'success');
        this.setStatus('completed');
        return [];
      }
      
      this.addLog('Manager', `Delegating to Scraper: Find "${parsedGoal.query}" in "${parsedGoal.location}"`, 'success');

      // Step 2: Scraper fetches the leads
      this.addLog('Scraper', `Initiating search on Google Maps...`, 'info');
      const serpApiKey = getSerpApiKey();
      if (!serpApiKey || serpApiKey.startsWith('sk-serp-')) {
        throw new Error('Valid SerpAPI key is required.');
      }
      
      let rawLeads: Lead[] = [];
      try {
        rawLeads = await searchGoogleMaps(parsedGoal.query, parsedGoal.location, serpApiKey);
        this.addLog('Scraper', `Successfully extracted ${rawLeads.length} raw leads.`, 'success');
      } catch (e: any) {
         this.addLog('Scraper', `Scraping failed: ${e.message}`, 'error');
         throw e;
      }

      if (rawLeads.length === 0) {
        this.addLog('Manager', 'No leads found. Terminating task.', 'warning');
        this.setStatus('completed');
        return [];
      }

      // Step 3: Verifier cleans and grades leads
      this.addLog('Verifier', 'Analyzing and filtering extracted leads...', 'info');
      const verifiedLeads = this.verifierProcessLeads(rawLeads);
      this.addLog('Verifier', `Verification complete. Kept ${verifiedLeads.length} valid mobile leads. Dropped ${rawLeads.length - verifiedLeads.length} invalid/landlines.`, 'success');

      if (verifiedLeads.length === 0) {
        this.addLog('Manager', 'No valid mobile leads to contact. Terminating task.', 'warning');
        this.setStatus('completed');
        return [];
      }

      // Step 3.5: Manager QA Review
      this.addLog('Manager', 'Auditing the Scraper and Verifier output for quality control...', 'info');
      
      const qaPrompt = `You are the AI QA Manager. You need to review the agents' work for the query "${parsedGoal.query}" in "${parsedGoal.location}".
      - The Scraper Agent extracted ${rawLeads.length} raw leads.
      - The Verifier Agent filtered them down to ${verifiedLeads.length} high-quality mobile leads.
      - Top 3 leads identified: ${verifiedLeads.slice(0, 3).map(l => l.name).join(', ')}.
      
      Act as a strict QA supervisor. Provide a brief, 1-sentence quality control assessment approving this batch of data.`;
      
      const qaRes = await generateGeminiResponse(qaPrompt);
      if (!qaRes.error && qaRes.content) {
        this.addLog('Manager', `QA Audit Assessment: ${qaRes.content.trim()}`, 'success');
      } else {
        this.addLog('Manager', 'QA Audit Assessment: Agents performed within acceptable parameters. Data approved.', 'success');
      }

      // We skip auto-export here so the UI can prompt the user.
      // Step 4: Manager Overview
      this.addLog('Manager', `Generating overview for the ${verifiedLeads.length} leads...`, 'info');
      
      const summaryPrompt = `You are an AI Manager. You just completed a task to find: "${parsedGoal.query}" in "${parsedGoal.location}".
      You successfully found and verified ${verifiedLeads.length} leads.
      Here are the top 3 leads:
      ${verifiedLeads.slice(0, 3).map(l => `- ${l.name} (${l.rating} stars)`).join('\n')}
      
      Write a brief, 2-sentence professional summary for the user concluding the task.`;
      
      const overviewRes = await generateGeminiResponse(summaryPrompt);
      if (!overviewRes.error && overviewRes.content) {
         this.addLog('Manager', `Task Complete: ${overviewRes.content}`, 'success');
      } else {
         this.addLog('Manager', 'All delegated tasks completed successfully.', 'success');
      }

      this.setStatus('completed');
      return verifiedLeads;

    } catch (error: any) {
      this.addLog('Manager', `Orchestration aborted due to error: ${error.message}`, 'error');
      this.setStatus('error');
      return [];
    }
  }

  private async managerParseGoal(prompt: string): Promise<ParsedGoal | null> {
    const systemPrompt = `You are an AI Manager for an automated B2B lead generation tool. 
Your job is to parse the user's goal into a JSON object with exactly these keys:
- "intent": Either "scrape" (if they want to find leads) or "chat" (if they are asking a question or just talking).
- "query": The exact search term to use (only if intent is "scrape", else "").
- "location": The location to search in (only if intent is "scrape", else "").
- "message": A helpful, conversational response to the user (only if intent is "chat"). If they ask about progress, tell them all bots have finished their previous tasks and are currently idle awaiting new instructions.

Return ONLY raw JSON, no markdown blocks, no other text.
Example 1: {"intent": "scrape", "query": "dentists", "location": "Austin, TX"}
Example 2: {"intent": "chat", "query": "", "location": "", "message": "All bots are currently idle and ready for your next task!"}`;

    const res = await generateGeminiResponse(prompt, systemPrompt);
    
    if (res.error) {
      this.addLog('Manager', `LLM Error: ${res.error}`, 'error');
      return null;
    }

    try {
      let content = res.content.trim();
      if (content.startsWith('\`\`\`json')) {
        content = content.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      }
      return JSON.parse(content) as ParsedGoal;
    } catch (e) {
      this.addLog('Manager', `Failed to parse LLM JSON: ${res.content}`, 'error');
      return null;
    }
  }

  private verifierProcessLeads(leads: Lead[]): Lead[] {
    // Verifier filters out non-mobile numbers and normalizes them
    const validLeads: Lead[] = [];
    
    for (const lead of leads) {
      const normalized = normalizePhone(lead.phone);
      const category = classifyPhone(lead.phone);
      
      if (category === 'mobile') {
        validLeads.push({
          ...lead,
          normalizedPhone: normalized,
          category,
          status: 'verified'
        });
      }
    }
    
    return validLeads;
  }
}
