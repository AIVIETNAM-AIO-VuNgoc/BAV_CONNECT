import { z } from 'zod';

const integer = (min, max) =>
  z.string().regex(/^\d+$/).pipe(z.coerce.number().int().min(min).max(max));
const vnd = integer(0, 1_000_000_000);

export const listingParams = z.object({ id: z.uuid() });
export const listingQuery = z
  .strictObject({
    q: z.string().trim().max(150).optional(),
    categoryId: z.uuid().optional(),
    type: z.enum(['SALE', 'EXCHANGE', 'GIVEAWAY', 'WANTED']).optional(),
    condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']).optional(),
    minPrice: vnd.optional(),
    maxPrice: vnd.optional(),
    sort: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
    page: integer(1, 2_147_483_647).default(1),
    limit: integer(1, 100).default(20),
  })
  .refine(
    ({ minPrice, maxPrice }) =>
      minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice,
    {
      path: ['maxPrice'],
      message: 'Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu.',
    },
  );
