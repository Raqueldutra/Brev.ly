export interface Link {
  id: string;
  originalUrl: string;
  shortUrl: string;
  accessCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLinkData {
  originalUrl: string;
  shortUrl: string;
}

export interface PaginatedLinks {
  data: Link[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ExportCSVResponse {
  url: string;
  fileName: string;
}

export interface APIErrorDetail {
  field: string;
  message: string;
}

export interface APIError {
  statusCode: number;
  error: string;
  message: string;
  details?: APIErrorDetail[];
}
