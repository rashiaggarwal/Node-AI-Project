const aiService = require('../services/aiService');
const { aiQueue } = require('../queues/aiQueue');

/**
 * Handle Structured JSON Intent Analysis
 */

const analyzeIntent = async(req, res, next) => {
    try {
        const { prompt } = req.validatedBody;
        const userId = req.user.userId;
        const result = aiService.analyzeUserIntent(prompt, userId);

        res.status(200).json({
            success: true,
            requestId: req.id,
            data: result
        });
    } catch(error) {
        next(error);
    }
}

/**
 * Handle SSE Token Streaming
 */

const streamIntent = (req, res, next) => {
    const prompt = req.query.prompt;
    if(!prompt) {
        const error = new Error('Query parameter "prompt" is required');
        error.statusCode(400);
        return (next(error));
    }

    //set sse headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Request-Id', req.id);

    try {
        for await(const token of aiService.streamAIResponse(prompt)) {
            res.write(`data: ${JSON.stringify({token})}`);
        }
        res.write(`data: [DONE]\n\n`);
        res.end();
    } catch(error) {
        console.error(`[Stream Error] [Req: ${req.id}]`, error);
        res.write(`data: ${JSON.stringify({error: 'Streaming failed'})}`);
        res.end();
    }
}

const enqueueAIGeneration = async (req, res, next) => {
  try {
    const { prompt } = req.body;
    const userId = req.user.id; // From JWT Auth Middleware

    // Push job into Redis queue and return immediately (Fast HTTP response)
    const job = await aiQueue.add('generate-ai-text', {
      prompt,
      userId,
    }, {
      attempts: 3, // Retry up to 3 times if it fails
      backoff: {
        type: 'exponential',
        delay: 2000, // Wait 2s, then 4s, then 8s between retries
      },
      removeOnComplete: true, // Clean up Redis memory after success
    });

    res.status(202).json({
      success: true,
      message: 'AI generation task queued successfully.',
      jobId: job.id,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
    analyzeIntent, streamIntent, enqueueAIGeneration
};