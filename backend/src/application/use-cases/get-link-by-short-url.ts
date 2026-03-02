import type { LinkRepository } from '../../domain/repositories/link.repository';
import type { LinkResponseDTO } from '../dtos/link-response.dto';
import { AppError } from '../../shared/errors/app-error';

export class GetLinkByShortUrlUseCase {
  constructor(private linkRepository: LinkRepository) {}

  async execute(shortUrl: string): Promise<LinkResponseDTO> {
    const link = await this.linkRepository.findByShortUrl(shortUrl);

    if (!link) {
      throw new AppError('Link não encontrado.', 404);
    }

    return {
      id: link.id,
      originalUrl: link.originalUrl,
      shortUrl: link.shortUrl,
      accessCount: link.accessCount,
      createdAt: link.createdAt,
      updatedAt: link.updatedAt,
    };
  }
}
