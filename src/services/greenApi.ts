export const sendWhatsAppMessage = async (
  apiUrl: string,
  apiKey: string,
  phone: string,
  message: string
): Promise<boolean> => {
  if (!apiUrl || apiUrl.includes('waInstance1234') || !apiKey || apiKey.startsWith('gapi-***')) {
    throw new Error('Valid Green API URL and Key are required.');
  }

  // Ensure the URL correctly points to the proxy
  // Example: 'https://api.green-api.com/waInstance1234/sendMessage'
  // Proxy target: '/greenapi/waInstance1234/sendMessage'
  const urlObj = new URL(apiUrl);
  const path = urlObj.pathname;
  const proxyUrl = `/greenapi${path}`;

  // Clean the phone number (assuming it's a Pakistani number for WhatsApp)
  // Green API requires chat ID format: number@c.us
  const cleanedPhone = phone.replace(/\D/g, '');
  let chatId = `${cleanedPhone}@c.us`;

  // If number starts with 03, replace with 923
  if (cleanedPhone.startsWith('03') && cleanedPhone.length === 11) {
    chatId = `92${cleanedPhone.substring(1)}@c.us`;
  } else if (!cleanedPhone.startsWith('92') && cleanedPhone.length === 10) {
    chatId = `92${cleanedPhone}@c.us`;
  }

  try {
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chatId: chatId,
        message: message,
      }),
    });

    if (!response.ok) {
      const errData = await response.text();
      console.error('Green API error response:', errData);
      throw new Error(`Green API error: ${response.status}`);
    }

    const data = await response.json();
    return !!data.idMessage;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    throw error;
  }
};
