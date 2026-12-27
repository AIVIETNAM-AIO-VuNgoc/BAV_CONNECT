import { DataTypes } from 'sequelize';
import { column } from './definition.js';

const { STRING, UUID, BOOLEAN, BIGINT, DATE, TEXT, SMALLINT } = DataTypes;

export const marketplaceModels = [
  {
    name: 'Category',
    tableName: 'categories',
    attributes: () => ({
      name: column('name', STRING(100), { required: true }),
      slug: column('slug', STRING(100), { required: true, unique: true }),
      parentId: column('parent_id', UUID, { references: 'categories' }),
      isActive: column('is_active', BOOLEAN, { required: true, defaulted: true }),
    }),
  },
  {
    name: 'Listing',
    tableName: 'listings',
    attributes: () => ({
      code: column('code', STRING(24), { required: true, unique: true, defaulted: true }),
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      categoryId: column('category_id', UUID, { required: true, references: 'categories' }),
      type: column('type', STRING(16), {
        required: true,
        values: ['SALE', 'EXCHANGE', 'GIVEAWAY', 'WANTED'],
      }),
      title: column('title', STRING(150), { required: true }),
      description: column('description', STRING(3000), { required: true }),
      price: column('price', BIGINT),
      condition: column('condition', STRING(16), {
        values: ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR'],
      }),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: [
          'DRAFT',
          'PENDING',
          'ACTIVE',
          'REJECTED',
          'RESERVED',
          'COMPLETED',
          'CLOSED',
          'HIDDEN',
        ],
      }),
      publishedAt: column('published_at', DATE),
    }),
  },
  {
    name: 'ListingImage',
    tableName: 'listing_images',
    attributes: () => ({
      listingId: column('listing_id', UUID, { required: true, references: 'listings' }),
      assetId: column('asset_id', TEXT, { required: true, unique: true }),
      url: column('url', TEXT, { required: true }),
      position: column('position', SMALLINT, { required: true }),
    }),
    uniqueKeys: [['listing_id', 'position']],
  },
  {
    name: 'ListingFavorite',
    tableName: 'listing_favorites',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      listingId: column('listing_id', UUID, { required: true, references: 'listings' }),
    }),
    uniqueKeys: [['user_id', 'listing_id']],
  },
  {
    name: 'ExchangePreference',
    tableName: 'exchange_preferences',
    attributes: () => ({
      listingId: column('listing_id', UUID, { required: true, references: 'listings' }),
      categoryId: column('category_id', UUID, { references: 'categories' }),
      keyword: column('keyword', STRING(150)),
    }),
  },
];
