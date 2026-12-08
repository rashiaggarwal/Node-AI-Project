const validateBody = (schemaFn) => {
    return (req, res, next) => {
        const {error, value} = schemaFn(req.body);
        if(error) {
            const err = new Error(`Validation Error: ${error.message}`);
            err.statusCode = 400;
            return next(err);
        }
        req.validatedBody = value;
        next();
    }
}

const validateAIPrompt = (body) => {
    if(!body.prompt || typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
        return { error: { message: 'A valid "prompt" string is required'}};
    }
    return {value: {prompt: body.prompt.trim()}};
}

module.exports = { validateBody, validateAIPrompt};