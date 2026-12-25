import { DataTypes } from 'sequelize';

const { UUID, STRING, TEXT, BOOLEAN, BIGINT, DATE, SMALLINT } = DataTypes;
const pk = () => ({ type: UUID, primaryKey: true });

export function defineModels(database) {
  function model(name, tableName, attributes) {
    return database.define(
      name,
      { id: pk(), ...attributes },
      {
        tableName,
        underscored: true,
      },
    );
  }

  const User = model('User', 'users', {
    status: STRING(16),
    emailVerifiedAt: DATE,
  });
  const UserProfile = model('UserProfile', 'user_profiles', {
    userId: UUID,
    displayName: STRING(100),
    avatarUrl: TEXT,
  });
  const StudentVerification = model('StudentVerification', 'student_verifications', {
    userId: UUID,
    status: STRING(16),
  });
  const Category = model('Category', 'categories', {
    name: STRING(100),
    slug: STRING(100),
    parentId: UUID,
    isActive: BOOLEAN,
  });
  const Listing = model('Listing', 'listings', {
    code: STRING(24),
    userId: UUID,
    categoryId: UUID,
    type: STRING(16),
    title: STRING(150),
    description: STRING(3000),
    price: BIGINT,
    condition: STRING(16),
    status: STRING(16),
    publishedAt: DATE,
  });
  const ListingImage = model('ListingImage', 'listing_images', {
    listingId: UUID,
    url: TEXT,
    position: SMALLINT,
  });
  const ExchangePreference = model('ExchangePreference', 'exchange_preferences', {
    listingId: UUID,
    categoryId: UUID,
    keyword: STRING(150),
  });

  User.hasOne(UserProfile, { foreignKey: 'userId', as: 'profile' });
  User.hasOne(StudentVerification, {
    foreignKey: 'userId',
    as: 'approvedVerification',
    scope: { status: 'APPROVED' },
  });
  Listing.belongsTo(User, { foreignKey: 'userId', as: 'owner' });
  Listing.hasMany(ListingImage, { foreignKey: 'listingId', as: 'images' });
  Listing.hasMany(ExchangePreference, { foreignKey: 'listingId', as: 'exchangePreferences' });

  return { User, Category, Listing };
}
