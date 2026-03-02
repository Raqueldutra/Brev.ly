import type { CreateLinkData, Link, ListLinksParams, PaginatedLinks } from '../entities/link.entity';

export interface LinkRepository {
  create(data: CreateLinkData): Promise<Link>;
  findByShortUrl(shortUrl: string): Promise<Link | null>;
  findById(id: string): Promise<Link | null>;
  findAll(params: ListLinksParams): Promise<PaginatedLinks>;
  delete(id: string): Promise<void>;
  incrementAccessCount(id: string): Promise<void>;
  countAll(): Promise<number>;
}
