import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { errorHandler } from './shared/errors/error-handler';
import { linkRoutes } from './presentation/routes/link.routes';
import { DrizzleLinkRepository } from './infrastructure/repositories/drizzle-link.repository';
import { CloudflareR2Storage } from './infrastructure/storage/cloudflare-r2.storage';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

async function bootstrap() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    },
  });

  // Registrar plugins
  await app.register(cors, {
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  });

  // Swagger documentation
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Brev.ly API',
        description: 'API do sistema de encurtador de URLs Brev.ly',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${PORT}`,
          description: 'Development server',
        },
      ],
      tags: [
        { name: 'Links', description: 'Operações relacionadas a links' },
        { name: 'Redirect', description: 'Redirecionamento de links encurtados' },
      ],
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });

  // Error handler
  app.setErrorHandler(errorHandler);

  // Health check
  app.get('/health', async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  });

  // Inicializar repositórios e serviços
  const linkRepository = new DrizzleLinkRepository();

  // Configurar Cloudflare R2 Storage (opcional)
  let storageService: CloudflareR2Storage | null = null;
  if (
    process.env.CLOUDFLARE_ACCOUNT_ID &&
    process.env.CLOUDFLARE_ACCESS_KEY_ID &&
    process.env.CLOUDFLARE_SECRET_ACCESS_KEY &&
    process.env.CLOUDFLARE_BUCKET
  ) {
    storageService = new CloudflareR2Storage({
      accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
      accessKeyId: process.env.CLOUDFLARE_ACCESS_KEY_ID,
      secretAccessKey: process.env.CLOUDFLARE_SECRET_ACCESS_KEY,
      bucket: process.env.CLOUDFLARE_BUCKET,
      publicUrl: process.env.CLOUDFLARE_PUBLIC_URL || '',
    });
  }

  // Registrar rotas
  await app.register((instance) => linkRoutes(instance, linkRepository, storageService));

  // Iniciar servidor
  try {
    await app.listen({ port: PORT, host: HOST });
    console.log(`\n🚀 Server is running!`);
    console.log(`📝 API Documentation: http://localhost:${PORT}/docs`);
    console.log(`💚 Health Check: http://localhost:${PORT}/health\n`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

bootstrap();
