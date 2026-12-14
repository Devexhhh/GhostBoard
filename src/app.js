import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import confessionRouter from "./routes/confession.js";

export function createApp() {
    const app = express();

    const origins = process.env.CORS_ORIGIN?.split(",").map((o) => o.trim()).filter(Boolean);
    app.use(cors(origins?.length ? { origin: origins } : undefined));
    app.use(express.json({ limit: "16kb" }));

    app.get("/", (req, res) => {
        res.send("Ghostboard is alive!");
    });

    app.get("/health", (req, res) => {
        const dbUp = mongoose.connection.readyState === 1;
        res.status(dbUp ? 200 : 503).json({ status: dbUp ? "ok" : "degraded", db: dbUp });
    });

    app.use("/confessions", confessionRouter);

    app.use((req, res) => {
        res.status(404).json({ error: "Route not found" });
    });

    // Express 5 forwards rejected promises from async handlers here.
    // eslint-disable-next-line no-unused-vars
    app.use((err, req, res, next) => {
        if (err.type === "entity.parse.failed") {
            return res.status(400).json({ error: "Request body is not valid JSON" });
        }
        if (err.type === "entity.too.large") {
            return res.status(413).json({ error: "Request body is too large" });
        }
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    });

    return app;
}
