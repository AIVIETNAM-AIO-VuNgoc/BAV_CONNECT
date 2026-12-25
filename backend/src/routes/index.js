import { Router } from 'express';
import { categoryRoutes } from '../modules/categories/category.routes.js';
import { listingRoutes } from '../modules/listings/listing.routes.js';

export function apiRoutes(models) {
  const router = Router();
  router.use('/categories', categoryRoutes(models.Category));
  router.use('/listings', listingRoutes(models.Listing));
  return router;
}
