import { DataTypes } from 'sequelize';
import { column } from './definition.js';

const { STRING, BOOLEAN, UUID, DATE, TEXT, SMALLINT } = DataTypes;

export const communityModels = [
  {
    name: 'CommunityCategory',
    tableName: 'community_categories',
    attributes: () => ({
      name: column('name', STRING(100), { required: true }),
      slug: column('slug', STRING(100), { required: true, unique: true }),
      isActive: column('is_active', BOOLEAN, { required: true, defaulted: true }),
    }),
  },
  {
    name: 'CommunityPost',
    tableName: 'community_posts',
    attributes: () => ({
      code: column('code', STRING(24), { required: true, unique: true, defaulted: true }),
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      categoryId: column('category_id', UUID, { references: 'community_categories' }),
      type: column('type', STRING(16), {
        required: true,
        values: ['STUDY', 'TEAM', 'ROOMMATE', 'SKILL', 'EVENT', 'LOST', 'FOUND', 'OTHER'],
      }),
      title: column('title', STRING(150), { required: true }),
      description: column('description', STRING(3000), { required: true }),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: ['DRAFT', 'PENDING', 'ACTIVE', 'REJECTED', 'CLOSED', 'HIDDEN'],
      }),
      publishedAt: column('published_at', DATE),
    }),
  },
  {
    name: 'CommunityPostImage',
    tableName: 'community_post_images',
    attributes: () => ({
      postId: column('post_id', UUID, { required: true, references: 'community_posts' }),
      assetId: column('asset_id', TEXT, { required: true, unique: true }),
      url: column('url', TEXT, { required: true }),
      position: column('position', SMALLINT, { required: true }),
    }),
    uniqueKeys: [['post_id', 'position']],
  },
  {
    name: 'CommunityRequest',
    tableName: 'community_requests',
    attributes: () => ({
      postId: column('post_id', UUID, { required: true, references: 'community_posts' }),
      requesterId: column('requester_id', UUID, { required: true, references: 'users' }),
      message: column('message', STRING(1000), { required: true }),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: ['PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'EXPIRED'],
      }),
      respondedAt: column('responded_at', DATE),
    }),
  },
  {
    name: 'CommunityFavorite',
    tableName: 'community_favorites',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      postId: column('post_id', UUID, { required: true, references: 'community_posts' }),
    }),
    uniqueKeys: [['user_id', 'post_id']],
  },
];
