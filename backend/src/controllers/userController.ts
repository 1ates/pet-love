import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as auth from '../services/authService';

export const signup: RequestHandler = asyncHandler(async (req, res) => { res.status(201).json(await auth.signup(req.body)); });
export const signin: RequestHandler = asyncHandler(async (req, res) => { res.json(await auth.signin(req.body)); });
export const current: RequestHandler = asyncHandler(async (req, res) => { res.json(await auth.current(req.userId!, req.token)); });
export const full: RequestHandler = asyncHandler(async (req, res) => { res.json(await auth.full(req.userId!, req.token)); });
export const edit: RequestHandler = asyncHandler(async (req, res) => { res.json(await auth.edit(req.userId!, req.body, req.token)); });
export const addPet: RequestHandler = asyncHandler(async (req, res) => { res.json(await auth.addPet(req.userId!, req.body, req.token)); });
export const removePet: RequestHandler = asyncHandler(async (req, res) => { res.json(await auth.removePet(req.userId!, req.params.id, req.token)); });
export const signout: RequestHandler = asyncHandler(async (_req, res) => { res.json(await auth.signout()); });
