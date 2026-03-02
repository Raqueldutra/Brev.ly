export interface Link {
  id: string;
  originalUrl: string;
  shortUrl: string;
  accessCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateLinkData {
  originalUrl: string;
  shortUrl: string;
}

export interface ListLinksParams {
  page: number;
  limit: number;
}

export interface PaginatedLinks {
  data: Link[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
