export const getSerpApiKey = (): string => {
  return localStorage.getItem('serpApiKey') || '18d255d81bf8d8fa88d63caf23432966e345e8b9b6994d1b53a4f71bf252ebfb';
};

export const setSerpApiKey = (key: string): void => {
  localStorage.setItem('serpApiKey', key);
};

export const getWhatsappApiUrl = (): string => {
  return localStorage.getItem('whatsappApiUrl') || 'https://api.green-api.com/waInstance710701669787/sendMessage';
};

export const setWhatsappApiUrl = (url: string): void => {
  localStorage.setItem('whatsappApiUrl', url);
};

export const getWhatsappApiKey = (): string => {
  return localStorage.getItem('whatsappApiKey') || '4d24589033a143659970196d32551457d856639e74ee467296';
};

export const setWhatsappApiKey = (key: string): void => {
  localStorage.setItem('whatsappApiKey', key);
};

export const getGeminiApiKey = (): string => {
  return localStorage.getItem('geminiApiKey') || 'AIzaSyDKxo4Ih-DzS_pLCZVbUqGI8YvVbu5rnYs';
};

export const setGeminiApiKey = (key: string): void => {
  localStorage.setItem('geminiApiKey', key);
};

