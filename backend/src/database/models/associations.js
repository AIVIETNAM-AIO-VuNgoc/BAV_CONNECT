// Foreign-key columns and traversal aliases are explicit in both directions.
const references = [
  ['UserRole', 'User', 'userId', 'user', 'userRoles'],
  ['UserRole', 'Role', 'roleId', 'role', 'userRoles'],
  ['RolePermission', 'Role', 'roleId', 'role', 'rolePermissions'],
  ['RolePermission', 'Permission', 'permissionId', 'permission', 'rolePermissions'],
  ['OAuthAccount', 'User', 'userId', 'user', 'oauthAccounts'],
  ['RefreshToken', 'User', 'userId', 'user', 'refreshTokens'],
  ['RefreshToken', 'RefreshToken', 'replacedById', 'replacement', 'replacedTokens'],
  ['VerificationToken', 'User', 'userId', 'user', 'verificationTokens'],
  ['UserProfile', 'User', 'userId', 'user', 'profile', 'hasOne'],
  ['StudentVerification', 'User', 'userId', 'user', 'studentVerifications'],
  ['StudentVerification', 'User', 'reviewedBy', 'reviewer', 'reviewedVerifications'],
  ['UserBlock', 'User', 'blockerId', 'blocker', 'outgoingBlocks'],
  ['UserBlock', 'User', 'blockedId', 'blocked', 'incomingBlocks'],
  ['Category', 'Category', 'parentId', 'parent', 'children'],
  ['Listing', 'User', 'userId', 'owner', 'listings'],
  ['Listing', 'Category', 'categoryId', 'category', 'listings'],
  ['ListingImage', 'Listing', 'listingId', 'listing', 'images'],
  ['ListingFavorite', 'User', 'userId', 'user', 'listingFavorites'],
  ['ListingFavorite', 'Listing', 'listingId', 'listing', 'favorites'],
  ['ExchangePreference', 'Listing', 'listingId', 'listing', 'exchangePreferences'],
  ['ExchangePreference', 'Category', 'categoryId', 'category', 'exchangePreferences'],
  ['Offer', 'Listing', 'listingId', 'target', 'offers'],
  ['Offer', 'User', 'proposerId', 'proposer', 'offers'],
  ['OfferItem', 'Offer', 'offerId', 'offer', 'items'],
  ['OfferItem', 'Listing', 'listingId', 'listing', 'offeredItems'],
  ['Transaction', 'Offer', 'offerId', 'offer', 'transaction', 'hasOne'],
  ['TransactionItem', 'Transaction', 'transactionId', 'transaction', 'items'],
  ['TransactionItem', 'Listing', 'listingId', 'listing', 'transactionItems'],
  ['TransactionConfirmation', 'Transaction', 'transactionId', 'transaction', 'confirmations'],
  ['TransactionConfirmation', 'User', 'userId', 'user', 'transactionConfirmations'],
  ['TransactionStatusHistory', 'Transaction', 'transactionId', 'transaction', 'statusHistory'],
  ['TransactionStatusHistory', 'User', 'actorId', 'actor', 'transactionStatusChanges'],
  ['CommunityPost', 'User', 'userId', 'owner', 'communityPosts'],
  ['CommunityPost', 'CommunityCategory', 'categoryId', 'category', 'posts'],
  ['CommunityPostImage', 'CommunityPost', 'postId', 'post', 'images'],
  ['CommunityRequest', 'CommunityPost', 'postId', 'post', 'requests'],
  ['CommunityRequest', 'User', 'requesterId', 'requester', 'communityRequests'],
  ['CommunityFavorite', 'User', 'userId', 'user', 'communityFavorites'],
  ['CommunityFavorite', 'CommunityPost', 'postId', 'post', 'favorites'],
  ['Conversation', 'User', 'userLowId', 'userLow', 'conversationsAsLow'],
  ['Conversation', 'User', 'userHighId', 'userHigh', 'conversationsAsHigh'],
  ['ConversationMember', 'Conversation', 'conversationId', 'conversation', 'memberships'],
  ['ConversationMember', 'User', 'userId', 'user', 'conversationMemberships'],
  ['Message', 'Conversation', 'conversationId', 'conversation', 'messages'],
  ['Message', 'User', 'senderId', 'sender', 'sentMessages'],
  ['Message', 'Listing', 'listingId', 'listing', 'messageReferences'],
  ['MessageAttachment', 'Message', 'messageId', 'message', 'attachments'],
  ['Notification', 'User', 'userId', 'user', 'notifications'],
  ['Review', 'Transaction', 'transactionId', 'transaction', 'reviews'],
  ['Review', 'User', 'reviewerId', 'reviewer', 'writtenReviews'],
  ['MatchingResult', 'Listing', 'sourceListingId', 'sourceListing', 'outgoingMatches'],
  ['MatchingResult', 'Listing', 'targetListingId', 'targetListing', 'incomingMatches'],
  ['MatchingResult', 'CommunityPost', 'sourcePostId', 'sourcePost', 'outgoingMatches'],
  ['MatchingResult', 'CommunityPost', 'targetPostId', 'targetPost', 'incomingMatches'],
  ['Report', 'User', 'reporterId', 'reporter', 'submittedReports'],
  ['Report', 'User', 'targetUserId', 'targetUser', 'reportsAboutUser'],
  ['Report', 'User', 'assignedTo', 'assignee', 'assignedReports'],
  ['Report', 'Listing', 'listingId', 'listing', 'reports'],
  ['Report', 'CommunityPost', 'postId', 'post', 'reports'],
  ['Report', 'Transaction', 'transactionId', 'transaction', 'reports'],
  ['Report', 'Message', 'messageId', 'message', 'reports'],
  ['ModerationAction', 'User', 'actorId', 'actor', 'moderationActions'],
  ['ModerationAction', 'User', 'targetUserId', 'targetUser', 'moderationActionsAboutUser'],
  ['ModerationAction', 'Report', 'reportId', 'report', 'moderationActions'],
  ['ModerationAction', 'Listing', 'listingId', 'listing', 'moderationActions'],
  ['ModerationAction', 'CommunityPost', 'postId', 'post', 'moderationActions'],
  ['ModerationAction', 'Transaction', 'transactionId', 'transaction', 'moderationActions'],
  ['ModerationAction', 'Review', 'reviewId', 'review', 'moderationActions'],
  [
    'ModerationAction',
    'StudentVerification',
    'verificationId',
    'verification',
    'moderationActions',
  ],
  ['AuditLog', 'User', 'actorId', 'actor', 'auditLogs'],
];
const manyToMany = [
  ['User', 'Role', 'UserRole', 'userId', 'roleId', 'roles', 'users'],
  ['Role', 'Permission', 'RolePermission', 'roleId', 'permissionId', 'permissions', 'roles'],
  ['User', 'User', 'UserBlock', 'blockerId', 'blockedId', 'blockedUsers', 'blockedByUsers'],
  ['User', 'Listing', 'ListingFavorite', 'userId', 'listingId', 'favoriteListings', 'favoritedBy'],
  ['Offer', 'Listing', 'OfferItem', 'offerId', 'listingId', 'offeredListings', 'itemOffers'],
  [
    'Transaction',
    'Listing',
    'TransactionItem',
    'transactionId',
    'listingId',
    'listings',
    'transactions',
  ],
  [
    'Transaction',
    'User',
    'TransactionConfirmation',
    'transactionId',
    'userId',
    'confirmingUsers',
    'confirmedTransactions',
  ],
  [
    'User',
    'CommunityPost',
    'CommunityFavorite',
    'userId',
    'postId',
    'favoritePosts',
    'favoritedBy',
  ],
  [
    'Conversation',
    'User',
    'ConversationMember',
    'conversationId',
    'userId',
    'members',
    'conversations',
  ],
];

export function associate(models) {
  for (const [
    childName,
    parentName,
    foreignKey,
    parentAlias,
    childAlias,
    inverse = 'hasMany',
  ] of references) {
    const child = models[childName];
    const parent = models[parentName];
    child.belongsTo(parent, { as: parentAlias, foreignKey, targetKey: 'id', constraints: false });
    parent[inverse](child, { as: childAlias, foreignKey, sourceKey: 'id', constraints: false });
  }
  for (const [left, right, junction, foreignKey, otherKey, leftAlias, rightAlias] of manyToMany) {
    const options = {
      through: { model: models[junction], unique: false },
      sourceKey: 'id',
      targetKey: 'id',
      constraints: false,
    };
    models[left].belongsToMany(models[right], { ...options, as: leftAlias, foreignKey, otherKey });
    models[right].belongsToMany(models[left], {
      ...options,
      as: rightAlias,
      foreignKey: otherKey,
      otherKey: foreignKey,
    });
  }
  models.User.hasOne(models.StudentVerification, {
    foreignKey: 'userId',
    as: 'approvedVerification',
    scope: { status: 'APPROVED' },
    constraints: false,
  });
}

// Sequelize 6 has single-column association keys. Query both keys of the membership FK.
export function findMessageMembership({ ConversationMember }, message, options = {}) {
  return ConversationMember.findOne({
    ...options,
    where: { conversationId: message.conversationId, userId: message.senderId },
  });
}
