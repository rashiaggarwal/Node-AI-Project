const prisma = require('../utils/prisma');
const redis = require('../utils/redis');

async function getUserProfile(userId) {
  const cacheKey = `user:profile:${userId}`;

  // 1. Check Redis cache first
  const cachedData = await redis.get(cacheKey);
  if (cachedData) {
    return { data: JSON.parse(cachedData), source: 'cache' };
  }

  // 2. Cache Miss: Query PostgreSQL via Prisma
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, createdAt: true },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // 3. Store in Redis with a TTL of 1 hour (3600 seconds)
  await redis.setex(cacheKey, 3600, JSON.stringify(user));

  return { data: user, source: 'database' };
}

module.exports = { getUserProfile };