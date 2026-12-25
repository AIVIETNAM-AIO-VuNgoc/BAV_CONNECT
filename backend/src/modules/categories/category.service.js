export function categoryService(getCategories) {
  return {
    async list() {
      const categories = await getCategories();
      const nodes = new Map(
        categories.map((category) => [category.id, { ...category, children: [] }]),
      );
      const roots = [];
      for (const node of nodes.values()) {
        if (node.parentId === null) roots.push(node);
        else nodes.get(node.parentId)?.children.push(node);
      }
      return roots;
    },
  };
}
