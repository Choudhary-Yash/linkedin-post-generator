const { Queue, Worker, QueueEvents } = require('bullmq');
const Redis = require('ioredis');
const { PM_VOICE_TEMPLATE } = require('../utils/prompts'); // Reusing prompt logic
const { prisma } = require('../utils/db');

// Redis Connection
const connection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    maxRetriesPerRequest: null
};

const QUEUE_NAME = 'post-generation';

// 1. Create Queue (Producer)
const postQueue = new Queue(QUEUE_NAME, { connection });

// 2. Define Worker (Consumer)
// This strictly handles the "heavy lifting" (AI Generation)
const worker = new Worker(QUEUE_NAME, async (job) => {
    const { topic, tone, depth, likedPosts, userId } = job.data;
    console.log(`[Worker] Processing job ${job.id} for user ${userId || 'anon'}`);

    // --- REUSED GENERATION LOGIC ---
    if (!process.env.GROQ_API_KEY) throw new Error("Missing API Key");

    let dynamicExamples = '';
    if (likedPosts && likedPosts.length > 0) {
        dynamicExamples = `\nUSER-SPECIFIC PREFERRED STYLE (Follow this style closely):\n`;
        likedPosts.forEach((item, index) => {
            dynamicExamples += `\nExample ${index + 1}:\nTopic: ${item.topic}\nPost:\n${item.post}\n`;
        });
        dynamicExamples += `\n(End of User Preferred Style)\n`;
    }

    const systemPrompt = `${PM_VOICE_TEMPLATE}${dynamicExamples}`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `Topic: ${topic}\nTone: ${tone || 'reflective'}\nTarget Audience Depth: ${depth || 'mid-senior PM'}\n\nGenerate the LinkedIn post now:` }
            ],
            temperature: 0.7,
            max_tokens: 1024,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'API request failed');
    }

    const data = await response.json();
    const postContent = data.choices[0]?.message?.content || '';

    // SAVING TO DB (Happens in background worker now)
    // We allow the worker to handle the DB write for consistency
    let createdPost = null;
    try {
        createdPost = await prisma.post.create({
            data: {
                topic,
                tone,
                depth,
                generatedContent: postContent,
                userId: userId
            }
        });
    } catch (e) {
        console.error("DB Save failed", e);
    }

    return { post: postContent, postId: createdPost?.id };

}, { connection });

worker.on('completed', job => {
    console.log(`[Worker] Job ${job.id} completed!`);
});

worker.on('failed', (job, err) => {
    console.error(`[Worker] Job ${job.id} failed with ${err.message}`);
});

// 3. Queue Events (for waiting for completion)
const queueEvents = new QueueEvents(QUEUE_NAME, { connection });

module.exports = { postQueue, queueEvents };
