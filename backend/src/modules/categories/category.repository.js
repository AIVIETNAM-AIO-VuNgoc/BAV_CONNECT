export function getActiveCategories(Category) {
  return Category.findAll({
    where: { isActive: true },
    attributes: ['id', 'name', 'slug', 'parentId'],
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
    raw: true,
  });
}
