// This is a placeholder for real authentication (e.g., Clerk, Auth0, Firebase)
// For 100K DAU, you MUST replace this with a real provider.

const authMiddleware = async (req, res, next) => {
    // 1. Check for Auth Header (Bearer Token)
    const authHeader = req.headers.authorization;

    // MOCK: If no token, we analyze if we should allow anonymous (simulated)
    // For this dev phase, we will attach a Mock User.

    // In Production:
    // if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });
    // const user = await verifyToken(authHeader);

    req.user = {
        id: 'mock-user-id-123', // This UUID should exist in your DB or be created
        email: 'demo@example.com',
        plan: 'free'
    };

    console.log(`[Auth] Request from ${req.user.email}`);
    next();
};

module.exports = { authMiddleware };
