import { Op, literal, where } from 'sequelize';

const attributes = [
  'id',
  'code',
  'userId',
  'categoryId',
  'type',
  'title',
  'description',
  'price',
  'condition',
  'status',
  'publishedAt',
  'createdAt',
  'updatedAt',
];
const include = [
  {
    association: 'owner',
    attributes: ['id', 'emailVerifiedAt'],
    include: [
      { association: 'profile', attributes: ['displayName', 'avatarUrl'] },
      { association: 'approvedVerification', attributes: ['id'], required: false },
    ],
  },
  {
    association: 'images',
    attributes: ['id', 'url', 'position'],
    separate: true,
    order: [['position', 'ASC']],
  },
  {
    association: 'exchangePreferences',
    attributes: ['categoryId', 'keyword'],
    separate: true,
    order: [['id', 'ASC']],
  },
];
const sortOptions = {
  newest: ['publishedAt', 'DESC NULLS LAST'],
  price_asc: ['price', 'ASC NULLS LAST'],
  price_desc: ['price', 'DESC NULLS LAST'],
};

export function listingRepository(Listing) {
  return {
    async findPublic(filters) {
      const { page, limit, sort, q, categoryId, type, condition, minPrice, maxPrice } = filters;
      const criteria = { status: 'ACTIVE' };
      if (categoryId) criteria.categoryId = categoryId;
      if (type) criteria.type = type;
      if (condition) criteria.condition = condition;
      if (minPrice !== undefined || maxPrice !== undefined) {
        criteria.price = {};
        if (minPrice !== undefined) criteria.price[Op.gte] = minPrice;
        if (maxPrice !== undefined) criteria.price[Op.lte] = maxPrice;
      }
      if (q) {
        const pattern = q.replace(/[\\%_]/g, '\\$&');
        criteria[Op.and] = where(literal("lower(title || ' ' || description)"), {
          [Op.iLike]: `%${pattern}%`,
        });
      }
      const result = await Listing.findAndCountAll({
        attributes,
        include,
        where: criteria,
        order: [sortOptions[sort], ['id', 'ASC']],
        limit,
        offset: (page - 1) * limit,
      });
      return { rows: result.rows, total: result.count };
    },
    findPublicById(id) {
      return Listing.findOne({
        attributes,
        include,
        where: { id, status: 'ACTIVE' },
      });
    },
  };
}
