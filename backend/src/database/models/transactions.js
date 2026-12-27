import { DataTypes } from 'sequelize';
import { column } from './definition.js';

const { STRING, UUID, BIGINT, DATE, TEXT } = DataTypes;

export const transactionsModels = [
  {
    name: 'Offer',
    tableName: 'offers',
    attributes: () => ({
      code: column('code', STRING(24), { required: true, unique: true, defaulted: true }),
      listingId: column('listing_id', UUID, { required: true, references: 'listings' }),
      proposerId: column('proposer_id', UUID, { required: true, references: 'users' }),
      type: column('type', STRING(20), {
        required: true,
        values: ['PURCHASE', 'BARTER', 'BARTER_WITH_CASH', 'CLAIM'],
      }),
      cashAmount: column('cash_amount', BIGINT, { required: true, defaulted: true }),
      cashDirection: column('cash_direction', STRING(24), {
        required: true,
        values: ['NONE', 'PROPOSER_PAYS_OWNER', 'OWNER_PAYS_PROPOSER'],
      }),
      message: column('message', STRING(1000)),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: ['PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'EXPIRED'],
      }),
      expiresAt: column('expires_at', DATE, { required: true, defaulted: true }),
      respondedAt: column('responded_at', DATE),
    }),
  },
  {
    name: 'OfferItem',
    tableName: 'offer_items',
    attributes: () => ({
      offerId: column('offer_id', UUID, { required: true, references: 'offers' }),
      listingId: column('listing_id', UUID, { required: true, references: 'listings' }),
    }),
    uniqueKeys: [['offer_id', 'listing_id']],
  },
  {
    name: 'Transaction',
    tableName: 'transactions',
    attributes: () => ({
      code: column('code', STRING(24), { required: true, unique: true, defaulted: true }),
      offerId: column('offer_id', UUID, { required: true, unique: true, references: 'offers' }),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: ['ACTIVE', 'DISPUTED', 'COMPLETED', 'CANCELLED'],
      }),
      completedAt: column('completed_at', DATE),
    }),
  },
  {
    name: 'TransactionItem',
    tableName: 'transaction_items',
    attributes: () => ({
      transactionId: column('transaction_id', UUID, { required: true, references: 'transactions' }),
      listingId: column('listing_id', UUID, { required: true, references: 'listings' }),
    }),
    uniqueKeys: [['transaction_id', 'listing_id']],
  },
  {
    name: 'TransactionConfirmation',
    tableName: 'transaction_confirmations',
    attributes: () => ({
      transactionId: column('transaction_id', UUID, { required: true, references: 'transactions' }),
      userId: column('user_id', UUID, { required: true, references: 'users' }),
    }),
    uniqueKeys: [['transaction_id', 'user_id']],
  },
  {
    name: 'TransactionStatusHistory',
    tableName: 'transaction_status_histories',
    attributes: () => ({
      transactionId: column('transaction_id', UUID, { required: true, references: 'transactions' }),
      actorId: column('actor_id', UUID, { references: 'users' }),
      fromStatus: column('from_status', STRING(16), {
        values: ['ACTIVE', 'DISPUTED', 'COMPLETED', 'CANCELLED'],
      }),
      toStatus: column('to_status', STRING(16), {
        required: true,
        values: ['ACTIVE', 'DISPUTED', 'COMPLETED', 'CANCELLED'],
      }),
      reason: column('reason', TEXT),
    }),
  },
];
