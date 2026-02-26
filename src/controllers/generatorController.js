const { postQueue, queueEvents } = require('../queue/postQueue');
const { getCachedPost, setCachedPost } = require('../utils/cache');

const generatePost = async (req, res) => {
    try {
        const { topic, tone, depth, likedPosts } = req.body;

        if (!topic) {
            return res.status(400).json({ error: 'Topic is required' });
        }

        // 1. Check Cache (Optimization)
        try {
            const cachedContent = await getCachedPost(topic, tone, depth);
            if (cachedContent) {
                console.log(`[Cache] Hit for ${topic}`);
                return res.json({
                    post: cachedContent,
                    topic,
                    tone: tone || 'reflective',
                    depth: depth || 'mid-senior PM',
                    timestamp: new Date().toISOString(),
                    cached: true
                });
            }
        } catch (cacheErr) {
            console.error('[Cache] Error checking cache:', cacheErr);
        }

        // 2. Add Job to Queue (if no cache)
        const job = await postQueue.add('generate-post', {
            topic,
            tone,
            depth,
            likedPosts,
            userId: req.user?.id
        });

        console.log(`[API] Job enqueued: ${job.id}`);

        // WAIT FOR RESULT (Simulating real-time behavior for simpler Frontend)
        // In a real 100K DAU system, you would return { jobId } immediately and have client poll.
        try {
            const result = await job.waitUntilFinished(queueEvents, 20000); // 20s timeout

            // Save to Cache for future requests
            setCachedPost(topic, tone, depth, result.post).catch(e => console.error(e));

            res.json({
                post: result.post,
                topic,
                tone: tone || 'reflective',
                depth: depth || 'mid-senior PM',
                timestamp: new Date().toISOString()
            });

        } catch (jobError) {
            console.error('Job failed or timed out:', jobError);
            res.status(500).json({ error: 'Generation timed out or failed. Please try again.' });
        }

    } catch (error) {
        console.error('Error queuing post:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = { generatePost };
