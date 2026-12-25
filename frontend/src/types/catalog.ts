import type { z } from 'zod';
import type { categoriesResponse, listing, catalogFilters } from '@/schemas/catalog';

export type Listing = z.infer<typeof listing>;
export type Category = z.infer<typeof categoriesResponse>['data'][number];
export type CatalogFilters = z.infer<typeof catalogFilters>;
