import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { Confession } from "./models/Confession.js";
import { Reply } from "./models/Reply.js";

const HOUR = 60 * 60 * 1000;

// A handful of starter notes so a fresh database doesn't open on an empty board.
const SAMPLES = [
    { mood: "happy", hoursAgo: 2, votes: 14, title: "I finally called my grandmother back", body: "It had been four months. She didn't mention it once, just asked if I was eating enough and told me about her tomatoes. I'm calling every Sunday now.", replies: ["Tomato updates are the best kind of updates.", "This made my morning."] },
    { mood: "sad", hoursAgo: 5, votes: 22, title: "I still set two mugs out", body: "We broke up in March. Every morning I take down two mugs before I remember. I haven't put the second one away yet.", replies: ["Put it away when you're ready, not before."] },
    { mood: "confused", hoursAgo: 9, votes: 9, title: "Nobody at work knows I don't have a degree", body: "I've been a senior engineer for three years. The job posting said a degree was required. Nobody ever checked and I've stopped knowing whether I should bring it up." },
    { mood: "angry", hoursAgo: 14, votes: 6, title: "My roommate eats my labelled leftovers", body: "I wrote my name on it. I wrote the date on it. I drew a skull on it. It was still gone by noon and she asked me what I was making for dinner." },
    { mood: "excited", hoursAgo: 1, votes: 11, title: "I got the apartment with the big window", body: "Two years of saving and I signed the lease today. The window faces east. I'm going to put a terrible armchair right in front of it.", replies: ["Terrible armchairs are the correct choice."] },
    { mood: "happy", hoursAgo: 30, votes: 18, title: "I learned to swim at 34", body: "Adult beginner lessons on Thursday nights. Everyone else in the class is over sixty. Last week I swam a full length without stopping and the instructor clapped." },
    { mood: "sad", hoursAgo: 40, votes: 7, title: "I miss who my friends were in college", body: "We still have a group chat. It's mostly memes and birthday messages now. I don't know how to ask for more without it being weird." },
    { mood: "confused", hoursAgo: 52, votes: 3, title: "I can't tell if I like my job or just the people", body: "If my team left tomorrow I think I'd quit the same week. Is that a reason to stay or a reason to start looking?" },
    { mood: "excited", hoursAgo: 70, votes: 5, title: "Day 100 of learning Japanese", body: "I read a children's book about a cat without looking anything up. It took forty minutes. I feel unstoppable." },
    { mood: "angry", hoursAgo: 90, votes: 12, title: "The group project did itself, apparently", body: "I did the whole thing. The presentation slide credits all four of us equally. I said nothing and I'm still annoyed about it a week later." },
];

export async function seedIfEmpty() {
    const count = await Confession.estimatedDocumentCount();
    if (count > 0) return 0;

    const now = Date.now();
    for (const sample of SAMPLES) {
        const createdAt = new Date(now - sample.hoursAgo * HOUR);
        const confession = await Confession.create({
            title: sample.title,
            body: sample.body,
            mood: sample.mood,
            ghostId: randomUUID(),
            createdAt,
            vote: Array.from({ length: sample.votes }, () => ({ ghostId: randomUUID(), value: 1 })),
            replyCount: sample.replies?.length ?? 0,
        });
        for (const [i, body] of (sample.replies ?? []).entries()) {
            await Reply.create({
                confessionId: confession._id,
                body,
                ghostId: randomUUID(),
                createdAt: new Date(createdAt.getTime() + (i + 1) * 20 * 60 * 1000),
            });
        }
    }
    console.log(`Seeded ${SAMPLES.length} sample confessions`);
    return SAMPLES.length;
}

// `npm run seed` runs this file directly.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { default: mongoose } = await import("mongoose");
    await import("dotenv/config");
    const { connectDB } = await import("./db.js");
    await connectDB();
    const seeded = await seedIfEmpty();
    if (!seeded) console.log("Database already has confessions; nothing seeded.");
    await mongoose.disconnect();
}
