export function categoryController(service) {
  return async (_req, res) => {
    res.json({ data: await service.list() });
  };
}
