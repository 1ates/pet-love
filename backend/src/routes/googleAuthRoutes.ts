import { Router } from 'express';
import { authenticate } from '../controllers/googleAuthController';
import { validateBody } from '../middleware/validate';
import { z } from 'zod';

const googleAuthSchema = z.object({ credential: z.string().min(1, 'Credential is required') });

export const googleAuthRoutes = Router();

// POST /api/users/google
// Body: { credential: string }
// Response: { name: string, email: string, token: string }
// Errors: 400 (missing credential), 401 (invalid token), 403 (domain not allowed), 503 (not configured)
// OpenAPI: /api/users/google
// Tags: auth
// Summary: Authenticate with Google
// Description: Authenticate with Google using the ID token from Google Identity Services
// RequestBody: { credential: string }
// Responses:
//   200: { name: string, email: string, token: string }
//   400: { message: string, code: string }
//   401: { message: string, code: string }
//   403: { message: string, code: string }
//   503: { message: string, code: string }

googleAuthRoutes.post('/google', validateBody(googleAuthSchema), authenticate);