import { DataTypes } from 'sequelize';
import { column } from './definition.js';

const { STRING, TEXT, DATE, UUID, CHAR } = DataTypes;

export const identityModels = [
  {
    name: 'User',
    tableName: 'users',
    attributes: () => ({
      code: column('code', STRING(24), { required: true, unique: true, defaulted: true }),
      email: column('email', STRING(254), { required: true, unique: true }),
      passwordHash: column('password_hash', TEXT),
      emailVerifiedAt: column('email_verified_at', DATE),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: ['ACTIVE', 'SUSPENDED'],
      }),
    }),
  },
  {
    name: 'Role',
    tableName: 'roles',
    attributes: () => ({
      name: column('name', STRING(40), { required: true, unique: true }),
      description: column('description', TEXT),
    }),
  },
  {
    name: 'Permission',
    tableName: 'permissions',
    attributes: () => ({
      name: column('name', STRING(80), { required: true, unique: true }),
      description: column('description', TEXT),
    }),
  },
  {
    name: 'UserRole',
    tableName: 'user_roles',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      roleId: column('role_id', UUID, { required: true, references: 'roles' }),
    }),
    uniqueKeys: [['user_id', 'role_id']],
  },
  {
    name: 'RolePermission',
    tableName: 'role_permissions',
    attributes: () => ({
      roleId: column('role_id', UUID, { required: true, references: 'roles' }),
      permissionId: column('permission_id', UUID, { required: true, references: 'permissions' }),
    }),
    uniqueKeys: [['role_id', 'permission_id']],
  },
  {
    name: 'OAuthAccount',
    tableName: 'oauth_accounts',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      provider: column('provider', STRING(20), { required: true }),
      providerSubject: column('provider_subject', STRING(255), { required: true }),
    }),
    uniqueKeys: [
      ['provider', 'provider_subject'],
      ['user_id', 'provider'],
    ],
  },
  {
    name: 'RefreshToken',
    tableName: 'refresh_tokens',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      familyId: column('family_id', UUID, { required: true }),
      tokenHash: column('token_hash', CHAR(64), { required: true, unique: true }),
      expiresAt: column('expires_at', DATE, { required: true }),
      revokedAt: column('revoked_at', DATE),
      replacedById: column('replaced_by_id', UUID, { references: 'refresh_tokens' }),
    }),
  },
  {
    name: 'VerificationToken',
    tableName: 'verification_tokens',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      purpose: column('purpose', STRING(20), {
        required: true,
        values: ['VERIFY_EMAIL', 'RESET_PASSWORD'],
      }),
      tokenHash: column('token_hash', CHAR(64), { required: true, unique: true }),
      targetEmail: column('target_email', STRING(254)),
      expiresAt: column('expires_at', DATE, { required: true }),
      usedAt: column('used_at', DATE),
    }),
  },
  {
    name: 'UserProfile',
    tableName: 'user_profiles',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, unique: true, references: 'users' }),
      displayName: column('display_name', STRING(100), { required: true }),
      avatarUrl: column('avatar_url', TEXT),
      bio: column('bio', STRING(500)),
      faculty: column('faculty', STRING(100)),
      cohort: column('cohort', STRING(20)),
      phone: column('phone', STRING(25)),
    }),
  },
  {
    name: 'StudentVerification',
    tableName: 'student_verifications',
    attributes: () => ({
      userId: column('user_id', UUID, { required: true, references: 'users' }),
      studentCode: column('student_code', STRING(40), { required: true }),
      proofAssetId: column('proof_asset_id', TEXT),
      status: column('status', STRING(16), {
        required: true,
        defaulted: true,
        values: ['PENDING', 'APPROVED', 'REJECTED', 'REVOKED'],
      }),
      reviewedBy: column('reviewed_by', UUID, { references: 'users' }),
      reviewedAt: column('reviewed_at', DATE),
      reason: column('reason', TEXT),
    }),
  },
  {
    name: 'UserBlock',
    tableName: 'user_blocks',
    attributes: () => ({
      blockerId: column('blocker_id', UUID, { required: true, references: 'users' }),
      blockedId: column('blocked_id', UUID, { required: true, references: 'users' }),
    }),
    uniqueKeys: [['blocker_id', 'blocked_id']],
  },
];
