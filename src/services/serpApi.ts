import { SheetLead, classifyPhone } from './googleSheets';

export const searchGoogleMaps = async (
  query: string,
  location: string,
  apiKey: string
): Promise<Omit<SheetLead, 'id'>[]> => {
  if (!apiKey || apiKey.startsWith('sk-serp-***')) {
    throw new Error('Valid SerpAPI key is required.');
  }

  let allResults: any[] = [];
  const maxPages = 3; // Fetch up to 60 results (20 per page)

  for (let page = 0; page < maxPages; page++) {
    const start = page * 20;
    
    const params = new URLSearchParams({
      engine: 'google_maps',
      q: `${query} in ${location}, Pakistan`,
      api_key: apiKey,
      start: start.toString(),
    });

    const url = `/serpapi/search.json?${params.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`SerpAPI error: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const localResults = data.local_results || [];
      allResults = [...allResults, ...localResults];

      // If no next page token or less than 20 results returned, break early
      if (localResults.length < 20 || (!data.serpapi_pagination?.next && !data.serpapi_pagination?.next_page_token)) {
        break;
      }
      
      // Prevent rate limits
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('Error fetching from SerpAPI:', error);
      // If first page fails, throw. Otherwise, return what we have so far.
      if (page === 0) throw error;
      break;
    }
  }

  return allResults.map((result: any) => {
      const phone = result.phone || 'N/A';
      const website = result.website || 'N/A';
      
      return {
        name: result.title || 'Unknown Business',
        website,
        phone,
        normalizedPhone: phone,
        address: result.address || `${location}, Pakistan`,
        rating: result.rating || 0,
        category: classifyPhone(phone),
        status: 'scraped',
        city: location,
        scrapedAt: new Date().toISOString(),
      };
    });
};
