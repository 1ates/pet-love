import { Router } from 'express';
import * as controller from '../controllers/catalogController';
import { validateQuery } from '../middleware/validate';
import { cityQuery, newsQuery } from '../validation/schemas';

export const catalogRoutes = Router();
catalogRoutes.get('/cities', validateQuery(cityQuery), controller.cities);
catalogRoutes.get('/cities/locations', controller.locations);
catalogRoutes.get('/friends', controller.friends);
catalogRoutes.get('/news', validateQuery(newsQuery), controller.news);
