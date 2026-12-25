const student = [
  'profile:write',
  'listing:write',
  'offer:write',
  'transaction:participate',
  'community:write',
  'message:write',
  'notification:read',
  'review:write',
  'report:create',
  'matching:read',
];
const moderator = [
  'moderation:listing',
  'moderation:community',
  'moderation:report',
  'moderation:verification',
  'moderation:transaction',
  'moderation:review',
  'admin:user:read',
];
const admin = [
  'admin:user:write',
  'admin:rbac',
  'admin:category',
  'admin:audit',
  'admin:analytics',
];

module.exports = {
  STUDENT: student,
  MODERATOR: moderator,
  ADMIN: [...student, ...moderator, ...admin],
};
