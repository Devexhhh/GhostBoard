import "dotenv/config";
import { connectDB } from "./db.js";
import { createApp } from "./app.js";
import { seedIfEmpty } from "./seed.js";

const PORT = Number(process.env.PORT) || 3000;

await connectDB();

if (process.env.SEED_ON_EMPTY === "true") {
    await seedIfEmpty();
}

const app = createApp();
app.listen(PORT, () => {
    console.log(`Ghostboard API listening on port ${PORT}`);
});
