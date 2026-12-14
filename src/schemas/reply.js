import { z } from 'zod';

export const replySchema = z.object({
    body: z.string().trim().min(2).max(500),
    ghostId: z.uuid()
});
