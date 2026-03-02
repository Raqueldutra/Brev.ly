import type { LinkRepository } from '../../domain/repositories/link.repository';
import type { CreateLinkDTO } from '../dtos/create-link.dto';
import type { LinkResponseDTO } from '../dtos/link-response.dto';
import { AppError } from '../../shared/errors/app-error';

export class CreateLinkUseCase {
  constructor(private linkRepository: LinkRepository) {}

  async execute(data: CreateLinkDTO): Promise<LinkResponseDTO> {
    // Validar formato da URL encurtada (apenas letras, números e hífens)
    const shortUrlRegex = /^[a-zA-Z0-9-]+$/;
    if (!shortUrlRegex.test(data.shortUrl)) {
      throw new AppError('URL encurtada mal formatada. Use apenas letras, números e hífens.', 400);
    }

    // Verificar se shortUrl já existe
    const existingLink = await this.linkRepository.findByShortUrl(data.shortUrl);
    if (existingLink) {
      throw new AppError('Esta URL encurtada já está em uso.', 409);
    }

    // Criar link
    const link = await this.linkRepository.create(data);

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
