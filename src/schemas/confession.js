import { z } from 'zod';
import { MOODS } from '../models/Confession.js';

export const confessionSchema = z.object({
    title: z.string().trim().min(3).max(80),
    body: z.string().trim().min(10).max(1200),
    mood: z.enum(MOODS),
    ghostId: z.uuid()
});

export const feedQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
    sort: z.enum(['hot', 'new', 'top']).default('hot'),
    mood: z.enum(MOODS).optional(),
});
