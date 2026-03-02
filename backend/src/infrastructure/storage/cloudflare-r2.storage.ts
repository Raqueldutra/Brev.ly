import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import type { StorageService, StorageConfig } from '../../domain/services/storage.service';
import { AppError } from '../../shared/errors/app-error';

export class CloudflareR2Storage implements StorageService {
  private client: S3Client;
  private config: StorageConfig;

  constructor(config: StorageConfig) {
    this.config = config;

    // Validar se as credenciais foram fornecidas
    if (!config.accountId || !config.accessKeyId || !config.secretAccessKey || !config.bucket) {
      throw new AppError(
        'Cloudflare R2 não configurado. Verifique as variáveis de ambiente CLOUDFLARE_*',
        500
      );
    }

    // Configurar cliente S3 para Cloudflare R2
    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  async uploadFile(fileName: string, content: Buffer, contentType: string): Promise<string> {
    try {
      const command = new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: fileName,
        Body: content,
        ContentType: contentType,
      });

      await this.client.send(command);

      // Retornar URL pública do arquivo
      const publicUrl = `${this.config.publicUrl}/${fileName}`;
      return publicUrl;
    } catch (error) {
      console.error('[Cloudflare R2] Erro ao fazer upload:', error);
      throw new AppError('Erro ao fazer upload do arquivo para o CDN.', 500);
    }
  }
}
