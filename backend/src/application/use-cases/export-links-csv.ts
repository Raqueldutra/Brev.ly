import type { LinkRepository } from '../../domain/repositories/link.repository';
import type { StorageService } from '../../domain/services/storage.service';
import { generateCSV } from '../../shared/utils/csv-generator';
import { randomUUID } from 'crypto';

export interface ExportLinksCSVResponse {
  url: string;
  fileName: string;
}

export class ExportLinksCSVUseCase {
  constructor(
    private linkRepository: LinkRepository,
    private storageService: StorageService
  ) {}

  async execute(): Promise<ExportLinksCSVResponse> {
    // Buscar todos os links (sem paginação para o export)
    const result = await this.linkRepository.findAll({ page: 1, limit: 10000 });

    // Preparar dados para o CSV
    const csvData = result.data.map((link) => ({
      originalUrl: link.originalUrl,
      shortUrl: link.shortUrl,
      accessCount: link.accessCount,
      createdAt: link.createdAt.toISOString(),
    }));

    // Gerar CSV
    const csvContent = await generateCSV(csvData);
    const csvBuffer = Buffer.from(csvContent, 'utf-8');

    // Gerar nome único para o arquivo
    const timestamp = Date.now();
    const uuid = randomUUID();
    const fileName = `links-export-${timestamp}-${uuid}.csv`;

    // Upload para storage (Cloudflare R2)
    const publicUrl = await this.storageService.uploadFile(fileName, csvBuffer, 'text/csv');

    return {
      url: publicUrl,
      fileName,
    };
  }
}
