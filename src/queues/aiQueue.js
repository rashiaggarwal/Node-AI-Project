// src/queues/aiQueue.js
const { Queue } = require('bullmq');
const Redis = require('ioredis');

// Reusable Redis connection for BullMQ
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: null, // Required by BullMQ
});

const aiQueue = new Queue('ai-generation-queue', { connection });

module.exports = { aiQueue, connection };