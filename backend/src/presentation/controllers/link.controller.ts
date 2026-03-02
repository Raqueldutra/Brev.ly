import type { FastifyRequest, FastifyReply } from 'fastify';
import { CreateLinkUseCase } from '../../application/use-cases/create-link';
import { DeleteLinkUseCase } from '../../application/use-cases/delete-link';
import { GetLinkByShortUrlUseCase } from '../../application/use-cases/get-link-by-short-url';
import { ListLinksUseCase } from '../../application/use-cases/list-links';
import { IncrementLinkAccessUseCase } from '../../application/use-cases/increment-link-access';
import { ExportLinksCSVUseCase } from '../../application/use-cases/export-links-csv';
import type { LinkRepository } from '../../domain/repositories/link.repository';
import type { StorageService } from '../../domain/services/storage.service';
import { AppError } from '../../shared/errors/app-error';
import {
  createLinkSchema,
  listLinksSchema,
  getByShortUrlSchema,
  deleteByIdSchema,
} from '../validators/link.validator';

export class LinkController {
  constructor(
    private linkRepository: LinkRepository,
    private storageService: StorageService | null
  ) {}

  async createLink(request: FastifyRequest, reply: FastifyReply) {
    const data = createLinkSchema.parse(request.body);

    const useCase = new CreateLinkUseCase(this.linkRepository);
    const link = await useCase.execute(data);

    return reply.status(201).send(link);
  }

  async listLinks(request: FastifyRequest, reply: FastifyReply) {
    const params = listLinksSchema.parse(request.query);

    const useCase = new ListLinksUseCase(this.linkRepository);
    const result = await useCase.execute(params);

    return reply.status(200).send(result);
  }

  async getLinkByShortUrl(request: FastifyRequest, reply: FastifyReply) {
    const { shortUrl } = getByShortUrlSchema.parse(request.params);

    const useCase = new GetLinkByShortUrlUseCase(this.linkRepository);
    const link = await useCase.execute(shortUrl);

    return reply.status(200).send(link);
  }

  async deleteLink(request: FastifyRequest, reply: FastifyReply) {
    const { id } = deleteByIdSchema.parse(request.params);

    const useCase = new DeleteLinkUseCase(this.linkRepository);
    await useCase.execute(id);

    return reply.status(204).send();
  }

  async incrementAccess(request: FastifyRequest, reply: FastifyReply) {
    const { id } = deleteByIdSchema.parse(request.params);

    const useCase = new IncrementLinkAccessUseCase(this.linkRepository);
    await useCase.execute(id);

    return reply.status(204).send();
  }

  async exportLinks(request: FastifyRequest, reply: FastifyReply) {
    if (!this.storageService) {
      throw new AppError('Cloudflare R2 não configurado. Verifique as variáveis de ambiente CLOUDFLARE_*.', 503);
    }

    const useCase = new ExportLinksCSVUseCase(this.linkRepository, this.storageService);
    const result = await useCase.execute();

    return reply.status(200).send(result);
  }

  async redirect(request: FastifyRequest, reply: FastifyReply) {
    const { shortUrl } = getByShortUrlSchema.parse(request.params);

    const getLinkUseCase = new GetLinkByShortUrlUseCase(this.linkRepository);
    const link = await getLinkUseCase.execute(shortUrl);

    // Incrementar contador de forma assíncrona (não bloquear o redirect)
    const incrementUseCase = new IncrementLinkAccessUseCase(this.linkRepository);
    incrementUseCase.execute(link.id).catch((err) => {
      console.error('[Redirect] Erro ao incrementar contador:', err);
    });

    return reply.redirect(301, link.originalUrl);
  }
}
