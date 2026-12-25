import type { z } from 'zod';
import { requestApi } from '@/lib/api';
import {
  categoriesResponse,
  listingResponse,
  listingsResponse,
  type catalogFilters,
} from '@/schemas/catalog';

type Filters = Partial<z.infer<typeof catalogFilters>> & { page?: number; limit?: number };

export async function getCategories(signal: AbortSignal) {
  const response = await requestApi('/categories', categoriesResponse, { signal });
  return response.data;
}

export function getListings(filters: Filters, signal: AbortSignal) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value) query.set(name, String(value));
  }
  return requestApi(`/listings?${query}`, listingsResponse, { signal });
}

export async function getListing(id: string, signal: AbortSignal) {
  const response = await requestApi(`/listings/${encodeURIComponent(id)}`, listingResponse, {
    signal,
  });
  return response.data;
}
