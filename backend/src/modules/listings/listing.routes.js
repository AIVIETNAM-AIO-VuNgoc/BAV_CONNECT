import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { listingController } from './listing.controller.js';
import { listingRepository } from './listing.repository.js';
import { listingService } from './listing.service.js';
import { listingParams, listingQuery } from './listing.validation.js';

export function listingRoutes(Listing) {
  const router = Router();
  const controller = listingController(listingService(listingRepository(Listing)));
  router.get('/', validate('query', listingQuery), controller.list);
  router.get('/:id', validate('params', listingParams), controller.detail);
  return router;
}
