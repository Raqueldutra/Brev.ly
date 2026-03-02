export interface StorageService {
  uploadFile(fileName: string, content: Buffer, contentType: string): Promise<string>;
}

export interface StorageConfig {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicUrl: string;
}
