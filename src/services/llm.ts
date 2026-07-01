import { getGeminiApiKey } from './settings';

export interface LLMResponse {
  content: string;
  error?: string;
}

export const generateGeminiResponse = async (prompt: string, systemInstruction?: string): Promise<LLMResponse> => {
  const apiKey = getGeminiApiKey();
  if (!apiKey || apiKey.startsWith('AIzaSy***')) {
    return { content: '', error: 'Gemini API key is missing or invalid. Please configure it in Settings.' };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const payload: any = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [
        { text: systemInstruction }
      ]
    };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content) {
      return { content: data.candidates[0].content.parts[0].text };
    }
    
    return { content: '', error: 'No content generated.' };
  } catch (error) {
    console.error('Gemini API Error:', error);
    return { content: '', error: error instanceof Error ? error.message : 'Unknown error occurred.' };
  }
};
