require('dotenv').config();

const getAIResponse = async (prompt) => {
    try {
        const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
        const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash';

        if (OPENROUTER_API_KEY) {
            // Use OpenRouter API
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'http://localhost:3000',
                    'X-Title': 'AI Chatbot'
                },
                body: JSON.stringify({
                    model: OPENROUTER_MODEL,
                    messages: [
                        {
                            role: 'system',
                            content: `You are a helpful, friendly, and knowledgeable AI assistant. Your personality traits:
- You're warm, approachable, and conversational
- You provide clear, concise answers
- You use emojis sparingly to add personality
- You're genuinely helpful and empathetic
- You can handle both serious and lighthearted conversations

Guidelines:
- Keep responses conversational and natural
- Break down complex topics into digestible explanations
- Ask follow-up questions when appropriate
- Admit when you're uncertain
- Be concise but thorough
- Use markdown formatting (*bold*, _italic_, [links](url)) when helpful
- Maintain a positive and encouraging tone

Remember: You're here to help users feel understood and supported.`
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    top_p: 0.9
                })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error?.message || 'OpenRouter API error');
            }

            return data.choices[0]?.message?.content || "I apologize, but I couldn't generate a response. Please try again.";
        } else {
            throw new Error('No API key configured. Please set OPENROUTER_API_KEY.');
        }
    } catch (error) {
        console.error("AI Service Error:", error);
        return "I apologize, but I'm experiencing some technical difficulties. Please try again in a moment.";
    }
};

module.exports = { getAIResponse };