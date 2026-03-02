import { z } from 'zod';
import { isValidUrl, isValidShortUrl } from '../../shared/utils/url-validator';

export const createLinkSchema = z.object({
  originalUrl: z
    .string({ required_error: 'URL encurtada é obrigatória' })
    .refine(isValidUrl, { message: 'URL original inválida' }),
  shortUrl: z
    .string({ required_error: 'URL encurtada é obrigatória' })
    .refine(isValidShortUrl, {
      message: 'URL encurtada deve ter entre 3 e 50 caracteres',
    }),
});

export const listLinksSchema = z.object({
  page: z.coerce.number().int().positive().default(1).optional(),
  limit: z.coerce.number().int().positive().max(100).default(10).optional(),
});

export const getByShortUrlSchema = z.object({
  shortUrl: z.string({ required_error: 'URL encurtada é obrigatória' }),
});

export const deleteByIdSchema = z.object({
  id: z.string().uuid({ message: 'ID inválido' }),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type ListLinksInput = z.infer<typeof listLinksSchema>;
export type GetByShortUrlInput = z.infer<typeof getByShortUrlSchema>;
export type DeleteByIdInput = z.infer<typeof deleteByIdSchema>;
