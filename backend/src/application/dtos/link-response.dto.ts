export interface LinkResponseDTO {
  id: string;
  originalUrl: string;
  shortUrl: string;
  accessCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedLinksResponseDTO {
  data: LinkResponseDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
