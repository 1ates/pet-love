import { Router } from 'express';
import * as controller from '../controllers/userController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { authSchema, editSchema, loginSchema, petSchema } from '../validation/schemas';

export const userRoutes = Router();
userRoutes.post('/signup', validateBody(authSchema), controller.signup);
userRoutes.post('/signin', validateBody(loginSchema), controller.signin);
userRoutes.get('/current', requireAuth, controller.current);
userRoutes.get('/current/full', requireAuth, controller.full);
userRoutes.patch('/current/edit', requireAuth, validateBody(editSchema), controller.edit);
userRoutes.post('/current/pets/add', requireAuth, validateBody(petSchema), controller.addPet);
userRoutes.delete('/current/pets/remove/:id', requireAuth, controller.removePet);
userRoutes.post('/signout', requireAuth, controller.signout);
