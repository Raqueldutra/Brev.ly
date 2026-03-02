import type { LinkRepository } from '../../domain/repositories/link.repository';
import { AppError } from '../../shared/errors/app-error';

export class IncrementLinkAccessUseCase {
  constructor(private linkRepository: LinkRepository) {}

  async execute(id: string): Promise<void> {
    const link = await this.linkRepository.findById(id);

    if (!link) {
      throw new AppError('Link não encontrado.', 404);
    }

    await this.linkRepository.incrementAccessCount(id);
  }
}
