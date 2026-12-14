import mongoose from "mongoose";

export const MOODS = ["happy", "sad", "angry", "confused", "excited"];

const voteSchema = new mongoose.Schema(
    {
        ghostId: { type: String, required: true },
        value: { type: Number, enum: [1, -1], required: true },
    },
    { _id: false }
);

const reportSchema = new mongoose.Schema(
    {
        ghostId: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
    },
    { _id: false }
);

const confessionSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    mood: { type: String, enum: MOODS, required: true },
    ghostId: { type: String, required: true },
    vote: { type: [voteSchema], default: [] },
    replyCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    reports: { type: [reportSchema], default: [] },
    isHidden: { type: Boolean, default: false },
});

confessionSchema.index({ createdAt: -1 });
confessionSchema.index({ ghostId: 1 });
confessionSchema.index({ isHidden: 1, mood: 1 });

export const Confession = mongoose.model("Confession", confessionSchema);
