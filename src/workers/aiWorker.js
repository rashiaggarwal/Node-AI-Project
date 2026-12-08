// src/workers/aiWorker.js
const { Worker } = require('bullmq');
const { connection } = require('../queues/aiQueue');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

const worker = new Worker(
  'ai-generation-queue',
  async (job) => {
    logger.info(`[Worker] Processing job ${job.id} for user ${job.data.userId}`);
    
    const { prompt, userId } = job.data;

    // Simulate heavy OpenAI API call (or actual OpenAI integration)
    // const aiResponse = await openai.createCompletion(...)
    const simulatedAIResponse = `Generated response for: "${prompt}"`;

    // Save result to PostgreSQL database asynchronously
    await prisma.aILog.create({
      data: {
        userId,
        prompt,
        response: simulatedAIResponse,
        status: 'COMPLETED',
      },
    });

    logger.info(`[Worker] Job ${job.id} completed successfully.`);
    return { success: true, result: simulatedAIResponse };
  },
  { 
    connection,
    concurrency: 5, // Process up to 5 jobs simultaneously on this worker
  }
);

worker.on('completed', (job) => {
  logger.info(`Job ${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
  logger.error(`Job ${job.id} failed with error: ${err.message}`);
});

module.exports = worker;