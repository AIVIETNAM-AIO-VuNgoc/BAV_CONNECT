import { DataTypes } from 'sequelize';
import { column } from './definition.js';

const { UUID, DATE, STRING, TEXT, SMALLINT, JSONB } = DataTypes;

export const messagingModels = [
  {
    name: 'Conversation',
    tableName: 'conversations',
    attributes: () => ({
      userLowId: column('user_low_id', UUID, { required: true, references: 'users' }),
      userHighId: column('user_high_id', UUID, { required: true, references: 'users' }),
    }),
    uniqueKeys: [['user_low_id', 'user_high_id']],
  },
  {
    name: 'ConversationMember',
    tableName: 'conversation_members',
    attributes: () => ({
      conversationId: column('conversation_id', UUID, {
        required: true,
        references: 'conversations',
      }),
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      lastReadAt: column('last_read_at', DATE),
    }),
    uniqueKeys: [['conversation_id', 'user_id']],
  },
  {
    name: 'Message',
    tableName: 'messages',
    attributes: () => ({
      conversationId: column('conversation_id', UUID, {
        required: true,
        references: 'conversations',
      }),
      senderId: column('sender_id', UUID, { required: true, references: 'users' }),
      clientMessageId: column('client_message_id', UUID, { required: true }),
      content: column('content', STRING(2000)),
      listingId: column('listing_id', UUID, { references: 'listings' }),
    }),
    uniqueKeys: [['sender_id', 'client_message_id']],
  },
  {
    name: 'MessageAttachment',
    tableName: 'message_attachments',
    attributes: () => ({
      messageId: column('message_id', UUID, { required: true, references: 'messages' }),
      assetId: column('asset_id', TEXT, { required: true, unique: true }),
      position: column('position', SMALLINT, { required: true }),
    }),
    uniqueKeys: [['message_id', 'position']],
  },
  {
    name: 'Notification',
    tableName: 'notifications',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      eventKey: column('event_key', STRING(180), { required: true }),
      type: column('type', STRING(40), { required: true }),
      payload: column('payload', JSONB, { required: true, defaulted: true }),
      readAt: column('read_at', DATE),
    }),
    uniqueKeys: [['user_id', 'event_key']],
  },
];
