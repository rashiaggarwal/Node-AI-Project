const { QueueEvents } = require('bullmq');
const Redis = require('ioredis');
const { aiQueue } = require('../queues/aiQueue');

const eventsConnection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: null,
});

const queueEvents = new QueueEvents('ai-generation-queue', {
  connection: eventsConnection,
});

const streamJobEvents = async (req, res) => {
    const { jobId } = req.params;
    // Required SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (eventName, payload) => {
        res.write(`event: ${eventName}\n`);
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    // Check if the job already completed before the SSE connection opened
    const existingJob = await aiQueue.getJob(jobId);
    if (!existingJob) {
        sendEvent('error', { jobId, message: 'Job not found' });
        return res.end();
    }

    const currentState = await existingJob.getState();
    if (currentState === 'completed') {
        sendEvent('completed', { jobId, result: existingJob.returnvalue });
        return res.end();
    }
    if (currentState === 'failed') {
        sendEvent('failed', { jobId, error: existingJob.failedReason });
        return res.end();
    }
    sendEvent('status', { jobId, status: currentState });

    const onCompleted = ({ jobId: completedId, returnvalue }) => {
    if (completedId === jobId) {
      sendEvent('completed', { jobId, result: returnvalue });
      cleanup();
      res.end();
    }
  };

  const onFailed = ({ jobId: failedId, failedReason }) => {
    if (failedId === jobId) {
      sendEvent('failed', { jobId, error: failedReason });
      cleanup();
      res.end();
    }
  };

  const cleanup = () => {
    queueEvents.off('completed', onCompleted);
    queueEvents.off('failed', onFailed);
  };

  queueEvents.on('completed', onCompleted);
  queueEvents.on('failed', onFailed);

  req.on('close', () => {
    cleanup();
    res.end();
  });
};

module.exports = {streamJobEvents};
