import { Lead } from '../types';

export const exportLeadsToCSV = (leads: Lead[], filename: string = 'leads.csv') => {
  if (leads.length === 0) return;

  const headers = ['Name', 'Category', 'Phone', 'Address', 'Rating', 'Status', 'Scraped At'];
  
  const csvRows = [];
  csvRows.push(headers.join(','));

  for (const lead of leads) {
    const row = [
      `"${lead.name.replace(/"/g, '""')}"`,
      `"${lead.category}"`,
      `"${lead.phone}"`,
      `"${lead.address.replace(/"/g, '""')}"`,
      lead.rating,
      `"${lead.status}"`,
      `"${lead.scrapedAt || ''}"`
    ];
    csvRows.push(row.join(','));
  }

  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
