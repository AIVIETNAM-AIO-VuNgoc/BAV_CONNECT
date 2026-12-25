import { Router } from 'express';
import { categoryController } from './category.controller.js';
import { getActiveCategories } from './category.repository.js';
import { categoryService } from './category.service.js';

export function categoryRoutes(Category) {
  const router = Router();
  const service = categoryService(() => getActiveCategories(Category));
  router.get('/', categoryController(service));
  return router;
}
