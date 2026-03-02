import { stringify } from 'csv-stringify/sync';

interface CSVRecord {
  originalUrl: string;
  shortUrl: string;
  accessCount: number;
  createdAt: string;
}

export async function generateCSV(data: CSVRecord[]): Promise<string> {
  const csv = stringify(data, {
    header: true,
    columns: {
      originalUrl: 'URL Original',
      shortUrl: 'URL Encurtada',
      accessCount: 'Contagem de Acessos',
      createdAt: 'Data de Criação',
    },
    cast: {
      date: (value) => value.toISOString(),
    },
  });

  return csv;
}
