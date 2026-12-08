const OpenAI = require('openai');
require('dotenv').config();
const { z } = require('zod');
const prisma = require('../utils/prismaClient');

const openai = new OpenAI({apiKey: process.env.OPENAI_API_KEY});

const aiIntentResponseSchema = z.object({
    intent: z.string(),
    confidenceScore: z.number().min(0).max(1),
    isActionable: z.boolean()
});
/**
 * Generate Structured JSON using strict schema enforcement
 */

const analyzeUserIntent = async(userInput, userId) => {
    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
            { role: 'system', content: 'Extract intent and actionability from user prompts'},
            { role: 'user', content: userInput}
        ],
        response_format: {
            type: "json_schema",
            json_schema: {
                name: "intent_schema",
                schema: {
                    type: "object",
                    properties: {
                        intent: { type: "string"},
                        confidenceScore: { type:"number"},
                        isActionable: {type: "boolean"}
                    },
                    required: ["intent", "confidenceScore", "isActionable"],
                    additionalProperties: false
                }
            }
        }
    });

    const rawParsedJson = JSON.parse(response.choices[0].message.content);
    const validationResult = aiIntentResponseSchema.safeParse(rawParsedJson);

    if(!validationResult.success) {
        throw new Error('Invalid schema');
    }

    const result = validationResult.data;

    //Persist audit log
    await prisma.aiLog.create({
        data: {
            prompt: userInput,
            intent: result.intent,
            confidence: result.confidenceScore,
            userId: userId
        }
    })
}

/**
 * Async generator yielding tokens chunk by chunk for SSE streaming
 */

async function* streamAIResponse(prompt) {
    const stream = openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{role: 'user', content: prompt}],
        stream: true
    });

    for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if(text) yield text;
    }
}

module.exports = {analyzeUserIntent, streamAIResponse};