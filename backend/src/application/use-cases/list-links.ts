import type { LinkRepository } from '../../domain/repositories/link.repository';
import type { ListLinksDTO } from '../dtos/list-links.dto';
import type { PaginatedLinksResponseDTO } from '../dtos/link-response.dto';

export class ListLinksUseCase {
  constructor(private linkRepository: LinkRepository) {}

  async execute(params: ListLinksDTO): Promise<PaginatedLinksResponseDTO> {
    const page = params.page || 1;
    const limit = params.limit || 10;

    const result = await this.linkRepository.findAll({ page, limit });

    return {
      data: result.data.map((link) => ({
        id: link.id,
        originalUrl: link.originalUrl,
        shortUrl: link.shortUrl,
        accessCount: link.accessCount,
        createdAt: link.createdAt,
        updatedAt: link.updatedAt,
      })),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }
}
