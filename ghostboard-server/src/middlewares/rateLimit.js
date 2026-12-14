import { GhostActivity } from "../models/GhostActivity.js";

const WINDOW_MS = 60 * 60 * 1000;

// Per-ghost limits inside a rolling one-hour window.
export const LIMITS = {
    confession: { field: "confessionTime", max: 3 },
    vote: { field: "voteTime", max: 100 },
    reply: { field: "replyTime", max: 20 },
};

export const checkGhostLimits = async (ghostId, type) => {
    const limit = LIMITS[type];
    if (!limit) throw new Error(`Unknown limit type: ${type}`);

    const now = new Date();
    const windowStart = new Date(now.getTime() - WINDOW_MS);

    const activity =
        (await GhostActivity.findOne({ ghostId })) ??
        new GhostActivity({ ghostId, confessionTime: [], voteTime: [], replyTime: [] });

    const recent = (activity[limit.field] ?? []).filter((t) => t > windowStart);
    if (recent.length >= limit.max) {
        return false;
    }

    recent.push(now);
    activity[limit.field] = recent;
    await activity.save();
    return true;
};
