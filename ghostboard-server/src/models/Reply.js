import mongoose from "mongoose";

const replySchema = new mongoose.Schema({
    confessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Confession",
        required: true,
    },
    body: { type: String, required: true, trim: true },
    ghostId: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

replySchema.index({ confessionId: 1, createdAt: 1 });

export const Reply = mongoose.model("Reply", replySchema);
