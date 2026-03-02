import type { FastifyInstance } from 'fastify';
import { LinkController } from '../controllers/link.controller';
import type { LinkRepository } from '../../domain/repositories/link.repository';
import type { StorageService } from '../../domain/services/storage.service';

export async function linkRoutes(
  app: FastifyInstance,
  linkRepository: LinkRepository,
  storageService: StorageService | null
) {
  const controller = new LinkController(linkRepository, storageService);

  // Rotas da API
  app.post('/api/links', {
    schema: {
      tags: ['Links'],
      description: 'Criar um novo link encurtado',
      body: {
        type: 'object',
        required: ['originalUrl', 'shortUrl'],
        properties: {
          originalUrl: { type: 'string' },
          shortUrl: { type: 'string' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            originalUrl: { type: 'string' },
            shortUrl: { type: 'string' },
            accessCount: { type: 'number' },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' },
          },
        },
      },
    },
    handler: controller.createLink.bind(controller),
  });

  app.get('/api/links', {
    schema: {
      tags: ['Links'],
      description: 'Listar todos os links com paginação',
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'number', minimum: 1, default: 1 },
          limit: { type: 'number', minimum: 1, maximum: 100, default: 10 },
        },
      },
    },
    handler: controller.listLinks.bind(controller),
  });

  app.get('/api/links/:shortUrl', {
    schema: {
      tags: ['Links'],
      description: 'Obter um link pela URL encurtada',
      params: {
        type: 'object',
        required: ['shortUrl'],
        properties: {
          shortUrl: { type: 'string' },
        },
      },
    },
    handler: controller.getLinkByShortUrl.bind(controller),
  });

  app.delete('/api/links/:id', {
    schema: {
      tags: ['Links'],
      description: 'Deletar um link pelo ID',
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      response: {
        204: { type: 'null' },
      },
    },
    handler: controller.deleteLink.bind(controller),
  });

  app.post('/api/links/:id/access', {
    schema: {
      tags: ['Links'],
      description: 'Incrementar contador de acessos',
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      response: {
        204: { type: 'null' },
      },
    },
    handler: controller.incrementAccess.bind(controller),
  });

  app.post('/api/links/export', {
    schema: {
      tags: ['Links'],
      description: 'Exportar links para CSV',
      response: {
        200: {
          type: 'object',
          properties: {
            url: { type: 'string' },
            fileName: { type: 'string' },
          },
        },
      },
    },
    handler: controller.exportLinks.bind(controller),
  });

  // Rota pública de redirecionamento
  app.get('/:shortUrl', {
    schema: {
      tags: ['Redirect'],
      description: 'Redirecionar para a URL original',
      params: {
        type: 'object',
        required: ['shortUrl'],
        properties: {
          shortUrl: { type: 'string' },
        },
      },
    },
    handler: controller.redirect.bind(controller),
  });
}
