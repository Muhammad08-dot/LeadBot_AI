# LeadBot AI 🤖
*Automated B2B Lead Generation Pipeline & Agentic AI Engine*

LeadBot AI is a modern, React-based web application designed to autonomously scrape, verify, and manage B2B business leads. By leveraging the power of LLMs (Google Gemini) for orchestration and SerpAPI for real-time map data, it acts as your personal data-mining assistant.

## ✨ Core Features
- **Agentic AI Orchestrator**: Just type what you want (e.g., *"Find software houses in Lahore"*) and the AI Manager parses your intent and delegates tasks to specialized sub-agents.
- **Autonomous Scraper**: Utilizes SerpAPI to fetch live, up-to-date business records directly from Google Maps.
- **Data Verification Engine**: Automatically filters out landlines, normalizes phone numbers, and drops low-quality leads so you only get actionable contacts.
- **Real-Time Progress Monitor**: Watch the bots work live through a sleek, terminal-style "Pipeline Progress Monitor" that streams logs as data is extracted.
- **1-Click Export**: Export your highly verified, clean list of business leads directly to a `.csv` file for your CRM.

## 🚀 Tech Stack
- **Frontend Framework**: React 18 with Vite
- **Styling**: Tailwind CSS (with custom Glassmorphism UI tokens)
- **Language**: TypeScript
- **AI Integration**: Google Gemini API (`@google/genai`)
- **Data Source**: SerpAPI (Google Maps Engine)
- **Icons**: Lucide React

## 🛠️ Getting Started

### Prerequisites
You will need Node.js installed on your machine. You will also need API keys for:
1. **Google Gemini** (for the AI Manager)
2. **SerpAPI** (for the Google Maps scraper)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Muhammad08-dot/LeadBot_AI.git
   cd LeadBot_AI
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the app in your browser (usually `http://localhost:5173`).
5. Navigate to the **Configuration** tab and paste your API keys.

## 🧠 Architecture Overview
The application uses a decoupled UI architecture:
- **Agent Command Center**: The input layer where users provide extraction goals in natural language.
- **AI Orchestrator**: The central brain (`src/services/aiOrchestrator.ts`) that manages state, parses LLM intents, and controls the scraping flow.
- **Progress Monitor**: The read-only observability layer where users track the live execution of the background tasks.

## 🔒 Security & Performance
- **Local Persistence**: All API keys are stored securely in your browser's local storage. No external databases are used.
- **Proxy Timeout Resilience**: The Vite development server is specifically configured to bypass strict SSL and handle long-running queries gracefully.

---
*Built with ❤️ for automated B2B outreach.*
