import { Router } from 'express';
import * as controller from '../controllers/noticeController';
import * as catalog from '../controllers/catalogController';
import { requireAuth } from '../middleware/auth';
import { validateQuery } from '../middleware/validate';
import { noticesQuery } from '../validation/schemas';

export const noticeRoutes = Router();
noticeRoutes.get('/notices', validateQuery(noticesQuery), controller.list);
noticeRoutes.get('/notices/categories', catalog.categories);
noticeRoutes.get('/notices/sex', catalog.sexes);
noticeRoutes.get('/notices/species', catalog.species);
noticeRoutes.post('/notices/favorites/add/:id', requireAuth, controller.addFavorite);
noticeRoutes.delete('/notices/favorites/remove/:id', requireAuth, controller.removeFavorite);
noticeRoutes.get('/notices/:id', requireAuth, controller.getOne);
