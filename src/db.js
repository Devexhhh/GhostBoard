import mongoose from "mongoose";

const MAX_ATTEMPTS = 10;

export const connectDB = async (uri = process.env.MONGO_URI) => {
    if (!uri) {
        console.error("MONGO_URI is not set. Copy .env.example to .env or use docker compose.");
        process.exit(1);
    }

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
            const connection = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
            console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
            return connection;
        } catch (error) {
            console.error(`MongoDB connection attempt ${attempt}/${MAX_ATTEMPTS} failed: ${error.message}`);
            if (attempt === MAX_ATTEMPTS) process.exit(1);
            await new Promise((r) => setTimeout(r, 2000 * attempt));
        }
    }
};
