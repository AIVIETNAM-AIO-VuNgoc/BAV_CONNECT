import { z } from 'zod';

export const listingType = z.enum(['SALE', 'EXCHANGE', 'GIVEAWAY', 'WANTED']);
export const listingSort = z.enum(['newest', 'price_asc', 'price_desc']);

const categoryFields = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
  parentId: z.uuid().nullable(),
});
type CategoryNode = z.infer<typeof categoryFields> & { children: CategoryNode[] };
const category: z.ZodType<CategoryNode> = categoryFields.extend({
  get children(): z.ZodArray<z.ZodType<CategoryNode>> {
    return z.array(category);
  },
});
export const categoriesResponse = z.object({ data: z.array(category) });

export const listing = z.object({
  id: z.uuid(),
  code: z.string(),
  categoryId: z.uuid(),
  userId: z.uuid(),
  owner: z.object({
    id: z.uuid(),
    displayName: z.string(),
    verified: z.boolean(),
    avatarUrl: z.string().nullable(),
  }),
  type: listingType,
  title: z.string(),
  description: z.string(),
  price: z.number().int().min(0).max(1e9).nullable(),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']).nullable(),
  status: z.literal('ACTIVE'),
  publishedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  images: z.array(
    z.object({
      id: z.uuid(),
      url: z.url({ protocol: /^https?$/ }),
      position: z.number().int().min(0).max(5),
    }),
  ),
  exchangePreferences: z.array(
    z.object({ categoryId: z.uuid().nullable(), keyword: z.string().nullable() }),
  ),
});
export const listingResponse = z.object({ data: listing });
export const listingsResponse = z.object({
  data: z.array(listing),
  meta: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
});

export const catalogFilters = z.object({
  q: z.string().max(150, 'Tìm kiếm tối đa 150 ký tự.'),
  type: z.union([listingType, z.literal('')]),
  categoryId: z.union([z.uuid(), z.literal('')]),
  sort: listingSort,
});
