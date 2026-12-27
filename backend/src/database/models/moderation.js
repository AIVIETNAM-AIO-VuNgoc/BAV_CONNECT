import { DataTypes } from 'sequelize';
import { column } from './definition.js';

const { UUID, SMALLINT, STRING, DATE, DECIMAL, JSONB } = DataTypes;

export const moderationModels = [
  {
    name: 'Review',
    tableName: 'reviews',
    attributes: () => ({
      transactionId: column('transaction_id', UUID, { required: true, references: 'transactions' }),
      reviewerId: column('reviewer_id', UUID, { required: true, references: 'users' }),
      rating: column('rating', SMALLINT, { required: true }),
      comment: column('comment', STRING(1000)),
      hiddenAt: column('hidden_at', DATE),
    }),
    uniqueKeys: [['transaction_id', 'reviewer_id']],
  },
  {
    name: 'MatchingResult',
    tableName: 'matching_results',
    attributes: () => ({
      sourceListingId: column('source_listing_id', UUID, { references: 'listings' }),
      targetListingId: column('target_listing_id', UUID, { references: 'listings' }),
      sourcePostId: column('source_post_id', UUID, { references: 'community_posts' }),
      targetPostId: column('target_post_id', UUID, { references: 'community_posts' }),
      score: column('score', DECIMAL(5, 2), { required: true }),
      explanation: column('explanation', JSONB, { required: true }),
      algoVersion: column('algo_version', STRING(30), { required: true }),
      dismissedAt: column('dismissed_at', DATE),
      notifiedAt: column('notified_at', DATE),
    }),
  },
  {
    name: 'Report',
    tableName: 'reports',
    attributes: () => ({
      code: column('code', STRING(24), { required: true, unique: true, defaulted: true }),
      reporterId: column('reporter_id', UUID, { required: true, references: 'users' }),
      targetUserId: column('target_user_id', UUID, { references: 'users' }),
      listingId: column('listing_id', UUID, { references: 'listings' }),
      postId: column('post_id', UUID, { references: 'community_posts' }),
      transactionId: column('transaction_id', UUID, { references: 'transactions' }),
      messageId: column('message_id', UUID, { references: 'messages' }),
      reason: column('reason', STRING(1000), { required: true }),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: ['OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED'],
      }),
      assignedTo: column('assigned_to', UUID, { references: 'users' }),
      resolvedAt: column('resolved_at', DATE),
    }),
  },
  {
    name: 'ModerationAction',
    tableName: 'moderation_actions',
    attributes: () => ({
      actorId: column('actor_id', UUID, { required: true, references: 'users' }),
      reportId: column('report_id', UUID, { references: 'reports' }),
      targetUserId: column('target_user_id', UUID, { references: 'users' }),
      listingId: column('listing_id', UUID, { references: 'listings' }),
      postId: column('post_id', UUID, { references: 'community_posts' }),
      transactionId: column('transaction_id', UUID, { references: 'transactions' }),
      reviewId: column('review_id', UUID, { references: 'reviews' }),
      verificationId: column('verification_id', UUID, { references: 'student_verifications' }),
      action: column('action', STRING(40), { required: true }),
      reason: column('reason', STRING(1000), { required: true }),
    }),
  },
  {
    name: 'AuditLog',
    tableName: 'audit_logs',
    attributes: () => ({
      actorId: column('actor_id', UUID, { references: 'users' }),
      action: column('action', STRING(80), { required: true }),
      resourceType: column('resource_type', STRING(40), { required: true }),
      resourceId: column('resource_id', UUID),
      metadata: column('metadata', JSONB, { required: true, defaulted: true }),
      requestId: column('request_id', UUID),
    }),
  },
];
