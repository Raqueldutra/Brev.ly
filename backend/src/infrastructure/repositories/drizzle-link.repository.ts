import { eq, desc, sql } from 'drizzle-orm';
import type { LinkRepository } from '../../domain/repositories/link.repository';
import type { CreateLinkData, Link, ListLinksParams, PaginatedLinks } from '../../domain/entities/link.entity';
import { db } from '../database/drizzle';
import { links } from '../database/schema';

export class DrizzleLinkRepository implements LinkRepository {
  async create(data: CreateLinkData): Promise<Link> {
    const [link] = await db
      .insert(links)
      .values({
        originalUrl: data.originalUrl,
        shortUrl: data.shortUrl,
      })
      .returning();

    return link;
  }

  async findByShortUrl(shortUrl: string): Promise<Link | null> {
    const [link] = await db
      .select()
      .from(links)
      .where(eq(links.shortUrl, shortUrl))
      .limit(1);

    return link || null;
  }

  async findById(id: string): Promise<Link | null> {
    const [link] = await db
      .select()
      .from(links)
      .where(eq(links.id, id))
      .limit(1);

    return link || null;
  }

  async findAll(params: ListLinksParams): Promise<PaginatedLinks> {
    const { page, limit } = params;
    const offset = (page - 1) * limit;

    // Buscar links com paginação
    const data = await db
      .select()
      .from(links)
      .orderBy(desc(links.createdAt))
      .limit(limit)
      .offset(offset);

    // Contar total de registros
    const total = await this.countAll();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async delete(id: string): Promise<void> {
    await db.delete(links).where(eq(links.id, id));
  }

  async incrementAccessCount(id: string): Promise<void> {
    await db
      .update(links)
      .set({
        accessCount: sql`${links.accessCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(links.id, id));
  }

  async countAll(): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`cast(count(*) as integer)` })
      .from(links);

    return result.count;
  }
}
