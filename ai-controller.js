// AI Controller - Manages AI conversation
import { CONFIG, API_ENDPOINTS } from './config.js';

export class AIController {
    constructor() {
        this.conversationHistory = [];
        this.apiKey = '';
        this.provider = CONFIG.ai.provider;
        this.isProcessing = false;
    }

    setApiKey(apiKey) {
        this.apiKey = apiKey;
        // Store in localStorage for persistence
        localStorage.setItem('ai_api_key', apiKey);
    }

    loadApiKey() {
        const stored = localStorage.getItem('ai_api_key');
        if (stored) {
            this.apiKey = stored;
            return true;
        }
        return false;
    }

    setProvider(provider) {
        this.provider = provider;
        CONFIG.ai.provider = provider;
        localStorage.setItem('ai_provider', provider);
    }

    clearHistory() {
        this.conversationHistory = [];
    }

    async sendMessage(userMessage) {
        if (!this.apiKey) {
            throw new Error('API key not set. Please configure your API key in settings.');
        }

        if (this.isProcessing) {
            throw new Error('Already processing a request');
        }

        this.isProcessing = true;

        try {
            // Add user message to history
            this.conversationHistory.push({
                role: 'user',
                content: userMessage
            });

            // Get AI response based on provider
            let response;
            if (this.provider === 'openai') {
                response = await this.getOpenAIResponse(userMessage);
            } else if (this.provider === 'gemini') {
                response = await this.getGeminiResponse(userMessage);
            } else if (this.provider === 'openrouter') {
                response = await this.getOpenRouterResponse(userMessage);
            } else {
                throw new Error('Invalid AI provider');
            }

            // Add assistant response to history
            this.conversationHistory.push({
                role: 'assistant',
                content: response
            });

            // Keep history manageable (last 10 messages)
            if (this.conversationHistory.length > 20) {
                this.conversationHistory = this.conversationHistory.slice(-20);
            }

            this.isProcessing = false;
            return response;

        } catch (error) {
            this.isProcessing = false;
            throw error;
        }
    }

    async getOpenAIResponse(userMessage) {
        const messages = [
            { role: 'system', content: CONFIG.ai.systemPrompt },
            ...this.conversationHistory
        ];

        const response = await fetch(API_ENDPOINTS.openai, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: CONFIG.ai.model === 'gemini-pro' ? 'gpt-4' : CONFIG.ai.model,
                messages: messages,
                max_tokens: CONFIG.ai.maxTokens,
                temperature: CONFIG.ai.temperature
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'OpenAI API error');
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    async getGeminiResponse(userMessage) {
        // Format conversation history for Gemini
        const contents = this.conversationHistory.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        const url = `${API_ENDPOINTS.gemini}?key=${this.apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: contents,
                generationConfig: {
                    temperature: CONFIG.ai.temperature,
                    maxOutputTokens: CONFIG.ai.maxTokens,
                },
                systemInstruction: {
                    parts: [{ text: CONFIG.ai.systemPrompt }]
                }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Gemini API error');
        }

        const data = await response.json();

        if (!data.candidates || data.candidates.length === 0) {
            throw new Error('No response from Gemini');
        }

        return data.candidates[0].content.parts[0].text;
    }

    async getOpenRouterResponse(userMessage) {
        const messages = [
            { role: 'system', content: CONFIG.ai.systemPrompt },
            ...this.conversationHistory
        ];

        const response = await fetch(API_ENDPOINTS.openrouter, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`,
                'HTTP-Referer': window.location.origin,
                'X-Title': 'AI Avatar WebXR'
            },
            body: JSON.stringify({
                model: 'openai/gpt-oss-20b:free',
                messages: messages,
                max_tokens: CONFIG.ai.maxTokens,
                temperature: CONFIG.ai.temperature
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'OpenRouter API error');
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    // Fallback: Simple rule-based responses if no API key
    getFallbackResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase();

        const responses = {
            'hello': 'Hello! How can I help you today?',
            'hi': 'Hi there! What would you like to know?',
            'how are you': 'I\'m doing great! Thanks for asking. How about you?',
            'what is your name': 'I\'m an AI avatar assistant. You can call me Avatar!',
            'help': 'I\'m here to help! You can ask me questions and I\'ll do my best to answer. Make sure to configure your API key in settings for full AI capabilities.',
            'bye': 'Goodbye! It was nice talking with you!',
            'thanks': 'You\'re welcome! Happy to help!',
            'default': 'That\'s interesting! To enable full AI conversation, please configure your API key in the settings.'
        };

        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                return response;
            }
        }

        return responses.default;
    }

    async getResponse(userMessage) {
        // Try AI response, fallback to rule-based
        try {
            if (this.apiKey) {
                return await this.sendMessage(userMessage);
            } else {
                return this.getFallbackResponse(userMessage);
            }
        } catch (error) {
            console.error('AI Error:', error);
            return `I encountered an error: ${error.message}. You can still chat with me using basic responses, or configure your API key for full AI capabilities.`;
        }
    }
}
