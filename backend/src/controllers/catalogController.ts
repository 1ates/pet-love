import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as catalog from '../services/catalogService';
import { listNews } from '../services/newsService';

export const categories: RequestHandler = asyncHandler(async (_req, res) => { res.json(await catalog.categories()); });
export const sexes: RequestHandler = asyncHandler(async (_req, res) => { res.json(await catalog.sexes()); });
export const species: RequestHandler = asyncHandler(async (_req, res) => { res.json(await catalog.species()); });
export const cities: RequestHandler = asyncHandler(async (req, res) => { res.json(await catalog.cities(req.query.keyword as string)); });
export const locations: RequestHandler = asyncHandler(async (_req, res) => { res.json(await catalog.locations()); });
export const friends: RequestHandler = asyncHandler(async (_req, res) => { res.json(await catalog.friends()); });
export const news: RequestHandler = asyncHandler(async (req, res) => { res.json(await listNews(req.query as unknown as { keyword?: string; page: number; limit: number })); });
