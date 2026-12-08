//Polling
const { aiQueue } = require('../queues/aiQueue');

const getJobStatus = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await aiQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    const state = await job.getState(); // 'waiting', 'active', 'completed', 'failed', etc.
    const result = state === 'completed' ? job.returnvalue : null;
    const error = state === 'failed' ? job.failedReason : null;

    return res.status(200).json({
      success: true,
      jobId: job.id,
      status: state,
      progress: job.progress || 0,
      result,
      error,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getJobStatus };