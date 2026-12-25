export function listingController(service) {
  return {
    async list(_req, res) {
      res.json(await service.list(res.locals.query));
    },
    async detail(_req, res) {
      res.json({ data: await service.detail(res.locals.params.id) });
    },
  };
}
