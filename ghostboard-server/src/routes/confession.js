import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { confessionSchema, feedQuerySchema } from "../schemas/confession.js";
import { reportSchema } from "../schemas/report.js";
import { voteSchema } from "../schemas/vote.js";
import { replySchema } from "../schemas/reply.js";
import { Confession, MOODS } from "../models/Confession.js";
import { Reply } from "../models/Reply.js";
import { checkGhostLimits } from "../middlewares/rateLimit.js";

const confessionRouter = Router();

const REPORTS_TO_HIDE = 5;
const VISIBLE = { isHidden: { $ne: true } };

// The ghost id identifies an anonymous browser. It is read from the
// X-Ghost-Id header (or the body, for older clients) and never sent back.
function getGhostId(req) {
    const candidate = req.get("x-ghost-id") ?? req.body?.ghostId;
    return z.uuid().safeParse(candidate).success ? candidate : null;
}

function validationError(res, error) {
    const issue = error.issues[0];
    const field = issue?.path?.join(".");
    return res.status(400).json({
        error: issue ? (field ? `${field}: ${issue.message}` : issue.message) : "Invalid request",
        details: z.treeifyError(error),
    });
}

// Public shape of a confession: votes, reports and author ids stay private.
function serialize(confession, ghostId) {
    const score = confession.vote.reduce((sum, v) => sum + v.value, 0);
    const mine = ghostId ? confession.vote.find((v) => v.ghostId === ghostId) : null;
    return {
        _id: confession._id,
        title: confession.title,
        body: confession.body,
        mood: confession.mood,
        score,
        votesCount: confession.vote.length,
        replyCount: confession.replyCount ?? 0,
        createdAt: confession.createdAt,
        myVote: mine?.value ?? 0,
        isMine: Boolean(ghostId) && confession.ghostId === ghostId,
        hasReported: Boolean(ghostId) && confession.reports.some((r) => r.ghostId === ghostId),
    };
}

async function findVisible(id) {
    return Confession.findOne({ _id: id, ...VISIBLE });
}

confessionRouter.param("id", (req, res, next, id) => {
    if (!mongoose.isValidObjectId(id)) {
        return res.status(404).json({ error: "Confession not found" });
    }
    next();
});

confessionRouter.post("/", async (req, res) => {
    const parsed = confessionSchema.safeParse({ ...req.body, ghostId: getGhostId(req) ?? req.body?.ghostId });
    if (!parsed.success) return validationError(res, parsed.error);

    const allowed = await checkGhostLimits(parsed.data.ghostId, "confession");
    if (!allowed) {
        return res
            .status(429)
            .json({ error: "You can post 3 confessions an hour. Try again later." });
    }

    const confession = await Confession.create({ ...parsed.data, vote: [] });
    res.status(201).json(serialize(confession, parsed.data.ghostId));
});

confessionRouter.get("/feed", async (req, res) => {
    const parsed = feedQuerySchema.safeParse(req.query);
    if (!parsed.success) return validationError(res, parsed.error);

    const { page, limit, sort, mood } = parsed.data;
    const ghostId = getGhostId(req) ?? "";
    const match = { ...VISIBLE, ...(mood ? { mood } : {}) };
    const now = new Date();

    const sortStage = {
        hot: { rank: -1, createdAt: -1 },
        new: { createdAt: -1 },
        top: { score: -1, createdAt: -1 },
    }[sort];

    const [result] = await Confession.aggregate([
        { $match: match },
        {
            $addFields: {
                score: { $sum: "$vote.value" },
                ageInHours: {
                    $divide: [{ $subtract: [now, "$createdAt"] }, 1000 * 60 * 60],
                },
            },
        },
        {
            $addFields: {
                rank: {
                    $divide: ["$score", { $sqrt: { $add: ["$ageInHours", 1] } }],
                },
            },
        },
        { $sort: sortStage },
        {
            $facet: {
                data: [
                    { $skip: (page - 1) * limit },
                    { $limit: limit },
                    {
                        $project: {
                            title: 1,
                            body: 1,
                            mood: 1,
                            score: 1,
                            createdAt: 1,
                            votesCount: { $size: "$vote" },
                            replyCount: { $ifNull: ["$replyCount", 0] },
                            myVote: {
                                $ifNull: [
                                    {
                                        $first: {
                                            $map: {
                                                input: {
                                                    $filter: {
                                                        input: "$vote",
                                                        cond: { $eq: ["$$this.ghostId", ghostId] },
                                                    },
                                                },
                                                in: "$$this.value",
                                            },
                                        },
                                    },
                                    0,
                                ],
                            },
                            isMine: { $eq: ["$ghostId", ghostId] },
                            hasReported: { $in: [ghostId, { $ifNull: ["$reports.ghostId", []] }] },
                        },
                    },
                ],
                total: [{ $count: "count" }],
            },
        },
    ]);

    const total = result.total[0]?.count ?? 0;
    res.json({
        page,
        limit,
        sort,
        mood: mood ?? null,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        data: result.data,
    });
});

confessionRouter.get("/stats", async (req, res) => {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [byMood, last24h, replies] = await Promise.all([
        Confession.aggregate([
            { $match: VISIBLE },
            { $group: { _id: "$mood", count: { $sum: 1 } } },
        ]),
        Confession.countDocuments({ ...VISIBLE, createdAt: { $gte: since } }),
        Reply.estimatedDocumentCount(),
    ]);

    const moods = Object.fromEntries(MOODS.map((m) => [m, 0]));
    for (const { _id, count } of byMood) {
        if (_id in moods) moods[_id] = count;
    }

    res.json({
        total: Object.values(moods).reduce((a, b) => a + b, 0),
        last24h,
        replies,
        moods,
    });
});

confessionRouter.get("/:id", async (req, res) => {
    const confession = await findVisible(req.params.id);
    if (!confession) {
        return res.status(404).json({ error: "Confession not found" });
    }
    res.json(serialize(confession, getGhostId(req)));
});

confessionRouter.delete("/:id", async (req, res) => {
    const ghostId = getGhostId(req);
    if (!ghostId) return res.status(400).json({ error: "Missing ghost id" });

    const confession = await Confession.findById(req.params.id);
    if (!confession) {
        return res.status(404).json({ error: "Confession not found" });
    }
    if (confession.ghostId !== ghostId) {
        return res.status(403).json({ error: "You can only delete your own confessions." });
    }

    await Promise.all([
        confession.deleteOne(),
        Reply.deleteMany({ confessionId: confession._id }),
    ]);
    res.json({ status: "deleted" });
});

confessionRouter.post("/:id/vote", async (req, res) => {
    const parsed = voteSchema.safeParse({ ...req.body, ghostId: getGhostId(req) ?? req.body?.ghostId });
    if (!parsed.success) return validationError(res, parsed.error);

    const { ghostId, value } = parsed.data;
    const confession = await findVisible(req.params.id);
    if (!confession) {
        return res.status(404).json({ error: "Confession not found" });
    }

    const allowed = await checkGhostLimits(ghostId, "vote");
    if (!allowed) {
        return res.status(429).json({ error: "Too many votes. Take a breather and try again later." });
    }

    const existing = confession.vote.find((v) => v.ghostId === ghostId);
    if (value === 0) {
        confession.vote = confession.vote.filter((v) => v.ghostId !== ghostId);
    } else if (existing) {
        existing.value = value;
    } else {
        confession.vote.push({ ghostId, value });
    }
    await confession.save();

    const { score, votesCount, myVote } = serialize(confession, ghostId);
    res.json({ status: value === 0 ? "neutralized" : "updated", score, votesCount, myVote });
});

confessionRouter.post("/:id/report", async (req, res) => {
    const parsed = reportSchema.safeParse({ ghostId: getGhostId(req) ?? req.body?.ghostId });
    if (!parsed.success) return validationError(res, parsed.error);

    const { ghostId } = parsed.data;
    const confession = await findVisible(req.params.id);
    if (!confession) {
        return res.status(404).json({ error: "Confession not found" });
    }
    if (confession.ghostId === ghostId) {
        return res.status(400).json({ error: "You can't report your own confession." });
    }
    if (confession.reports.some((r) => r.ghostId === ghostId)) {
        return res.status(400).json({ error: "You have already reported this confession." });
    }

    confession.reports.push({ ghostId });
    if (confession.reports.length >= REPORTS_TO_HIDE) {
        confession.isHidden = true;
    }
    await confession.save();
    res.json({ status: "reported", hidden: confession.isHidden });
});

confessionRouter.get("/:id/replies", async (req, res) => {
    const confession = await findVisible(req.params.id);
    if (!confession) {
        return res.status(404).json({ error: "Confession not found" });
    }

    const ghostId = getGhostId(req);
    const replies = await Reply.find({ confessionId: confession._id })
        .sort({ createdAt: 1 })
        .limit(200)
        .lean();

    res.json(
        replies.map((r) => ({
            _id: r._id,
            body: r.body,
            createdAt: r.createdAt,
            isMine: Boolean(ghostId) && r.ghostId === ghostId,
            isAuthor: r.ghostId === confession.ghostId,
        }))
    );
});

confessionRouter.post("/:id/replies", async (req, res) => {
    const parsed = replySchema.safeParse({ ...req.body, ghostId: getGhostId(req) ?? req.body?.ghostId });
    if (!parsed.success) return validationError(res, parsed.error);

    const { ghostId, body } = parsed.data;
    const confession = await findVisible(req.params.id);
    if (!confession) {
        return res.status(404).json({ error: "Confession not found" });
    }

    const allowed = await checkGhostLimits(ghostId, "reply");
    if (!allowed) {
        return res.status(429).json({ error: "You can leave 20 replies an hour. Try again later." });
    }

    const reply = await Reply.create({ confessionId: confession._id, body, ghostId });
    await Confession.updateOne({ _id: confession._id }, { $inc: { replyCount: 1 } });

    res.status(201).json({
        _id: reply._id,
        body: reply.body,
        createdAt: reply.createdAt,
        isMine: true,
        isAuthor: ghostId === confession.ghostId,
    });
});

export default confessionRouter;
