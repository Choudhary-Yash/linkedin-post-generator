const { prisma } = require('./src/utils/db');

async function main() {
    const posts = await prisma.post.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5
    });
    console.log('--- LATEST 5 POSTS ---');
    posts.forEach(p => {
        console.log(`[${p.id}] Topic: ${p.topic}`);
        console.log(`Preview: ${p.generatedContent.substring(0, 100)}...`);
        console.log('----------------------');
    });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
