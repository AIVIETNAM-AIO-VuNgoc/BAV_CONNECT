import { resourceNotFound } from '../../utils/http.js';

function toListing(listing) {
  const {
    id,
    code,
    userId,
    owner,
    categoryId,
    type,
    title,
    description,
    price,
    condition,
    status,
    publishedAt,
    createdAt,
    updatedAt,
    images,
    exchangePreferences,
  } = listing;
  return {
    id,
    code,
    userId,
    owner: {
      id: owner.id,
      displayName: owner.profile?.displayName ?? '',
      avatarUrl: owner.profile?.avatarUrl ?? null,
      verified: Boolean(owner.emailVerifiedAt && owner.approvedVerification),
    },
    categoryId,
    type,
    title,
    description,
    price: price === null ? null : Number(price),
    condition,
    status,
    publishedAt,
    createdAt,
    updatedAt,
    images: images.map(({ id, url, position }) => ({ id, url, position })),
    exchangePreferences: exchangePreferences.map(({ categoryId, keyword }) => ({
      categoryId,
      keyword,
    })),
  };
}

export function listingService(repository) {
  return {
    async list(filters) {
      const { rows, total } = await repository.findPublic(filters);
      const { page, limit } = filters;
      return {
        data: rows.map(toListing),
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    },
    async detail(id) {
      const listing = await repository.findPublicById(id);
      if (!listing) throw resourceNotFound();
      return toListing(listing);
    },
  };
}
