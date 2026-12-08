import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as notices from '../services/noticeService';

export const list: RequestHandler = asyncHandler(async (req, res) => { res.json(await notices.listNotices(req.query as any)); });
export const getOne: RequestHandler = asyncHandler(async (req, res) => { res.json(await notices.getNotice(req.params.id, req.userId)); });
export const addFavorite: RequestHandler = asyncHandler(async (req, res) => { res.json(await notices.addFavorite(req.userId!, req.params.id)); });
export const removeFavorite: RequestHandler = asyncHandler(async (req, res) => { res.json(await notices.removeFavorite(req.userId!, req.params.id)); });
