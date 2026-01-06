// UI Controller - Manages user interface interactions
import { CONFIG } from './config.js';

export class UIController {
    constructor(aiController, speechController, gestureSystem) {
        this.ai = aiController;
        this.speech = speechController;
        this.gestures = gestureSystem;

        this.elements = {
            loadingScreen: document.getElementById('loading-screen'),
            uiOverlay: document.getElementById('ui-overlay'),
            chatMessages: document.getElementById('chat-messages'),
            userInput: document.getElementById('user-input'),
            sendBtn: document.getElementById('send-btn'),
            typingIndicator: document.getElementById('typing-indicator'),
            settingsBtn: document.getElementById('settings-btn'),
            settingsPanel: document.getElementById('settings-panel'),
            closeSettings: document.getElementById('close-settings'),
            saveSettings: document.getElementById('save-settings'),
            arBtn: document.getElementById('ar-btn'),
            apiKeyInput: document.getElementById('api-key'),
            aiProviderSelect: document.getElementById('ai-provider'),
            voiceSelect: document.getElementById('voice-select'),
            speechRate: document.getElementById('speech-rate'),
            speechPitch: document.getElementById('speech-pitch'),
            rateValue: document.getElementById('rate-value'),
            pitchValue: document.getElementById('pitch-value')
        };

        this.initializeEventListeners();
        this.loadSettings();
        this.populateVoiceList();
    }

    initializeEventListeners() {
        // Send message
        this.elements.sendBtn.addEventListener('click', () => this.handleSendMessage());
        this.elements.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSendMessage();
            }
        });

        // Settings panel
        this.elements.settingsBtn.addEventListener('click', () => this.openSettings());
        this.elements.closeSettings.addEventListener('click', () => this.closeSettings());
        this.elements.saveSettings.addEventListener('click', () => this.saveSettings());

        // Speech controls
        this.elements.speechRate.addEventListener('input', (e) => {
            this.elements.rateValue.textContent = e.target.value;
        });

        this.elements.speechPitch.addEventListener('input', (e) => {
            this.elements.pitchValue.textContent = e.target.value;
        });

        // AR/VR button (will be connected to WebXR)
        this.elements.arBtn.addEventListener('click', () => this.handleARClick());
    }

    populateVoiceList() {
        const voices = this.speech.getVoices();

        const updateVoices = () => {
            const voices = this.speech.getVoices();
            this.elements.voiceSelect.innerHTML = '';

            voices.forEach(voice => {
                const option = document.createElement('option');
                option.value = voice.name;
                option.textContent = `${voice.name} (${voice.lang})`;
                this.elements.voiceSelect.appendChild(option);
            });

            // Set default voice
            const defaultVoice = this.speech.getDefaultVoice();
            if (defaultVoice) {
                this.elements.voiceSelect.value = defaultVoice.name;
            }
        };

        if (voices.length > 0) {
            updateVoices();
        } else {
            // Wait for voices to load
            setTimeout(updateVoices, 100);
        }
    }

    loadSettings() {
        // Load API key
        const apiKey = localStorage.getItem('ai_api_key');
        if (apiKey) {
            this.elements.apiKeyInput.value = apiKey;
            this.ai.setApiKey(apiKey);
        }

        // Load AI provider
        const provider = localStorage.getItem('ai_provider') || 'openrouter';
        this.elements.aiProviderSelect.value = provider;
        this.ai.setProvider(provider);

        // Load speech settings
        const speechRate = localStorage.getItem('speech_rate') || '1.0';
        const speechPitch = localStorage.getItem('speech_pitch') || '1.0';

        this.elements.speechRate.value = speechRate;
        this.elements.speechPitch.value = speechPitch;
        this.elements.rateValue.textContent = speechRate;
        this.elements.pitchValue.textContent = speechPitch;
    }

    saveSettings() {
        // Save API key
        const apiKey = this.elements.apiKeyInput.value.trim();
        if (apiKey) {
            this.ai.setApiKey(apiKey);
        }

        // Save AI provider
        const provider = this.elements.aiProviderSelect.value;
        this.ai.setProvider(provider);

        // Save speech settings
        const rate = parseFloat(this.elements.speechRate.value);
        const pitch = parseFloat(this.elements.speechPitch.value);
        const voice = this.elements.voiceSelect.value;

        localStorage.setItem('speech_rate', rate);
        localStorage.setItem('speech_pitch', pitch);
        localStorage.setItem('speech_voice', voice);

        this.speech.updateConfig({ rate, pitch, voice });

        this.closeSettings();
        this.showNotification('Settings saved successfully!');
    }

    openSettings() {
        this.elements.settingsPanel.classList.remove('hidden');
    }

    closeSettings() {
        this.elements.settingsPanel.classList.add('hidden');
    }

    async handleSendMessage() {
        const message = this.elements.userInput.value.trim();
        if (!message) return;

        // Clear input
        this.elements.userInput.value = '';
        this.elements.sendBtn.disabled = true;

        // Add user message to chat
        this.addMessage(message, 'user');

        // Show typing indicator
        this.showTypingIndicator();

        try {
            // Get AI response
            const response = await this.ai.getResponse(message);

            // Hide typing indicator
            this.hideTypingIndicator();

            // Add AI response to chat
            this.addMessage(response, 'assistant');

            // Speak response with gestures
            if (this.speech && this.gestures) {
                await this.speech.speakWithGestures(response, this.gestures);
            }

        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage(`Error: ${error.message}`, 'error');
        } finally {
            this.elements.sendBtn.disabled = false;
            this.elements.userInput.focus();
        }
    }

    addMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = type === 'user' ? '👤' : '🤖';

        const content = document.createElement('div');
        content.className = 'message-content';

        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        textDiv.textContent = text;

        content.appendChild(textDiv);
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);

        this.elements.chatMessages.appendChild(messageDiv);

        // Scroll to bottom
        this.elements.chatMessages.parentElement.scrollTop =
            this.elements.chatMessages.parentElement.scrollHeight;
    }

    showTypingIndicator() {
        this.elements.typingIndicator.classList.remove('hidden');
    }

    hideTypingIndicator() {
        this.elements.typingIndicator.classList.add('hidden');
    }

    showNotification(message) {
        // Simple notification (could be enhanced with a toast component)
        alert(message);
    }

    hideLoadingScreen() {
        this.elements.loadingScreen.classList.add('hidden');
        this.elements.uiOverlay.classList.remove('hidden');
    }

    updateLoadingStatus(status) {
        const statusElement = document.getElementById('loading-status');
        if (statusElement) {
            statusElement.textContent = status;
        }
    }

    handleARClick() {
        // This will be connected to the WebXR session in app.js
        const event = new CustomEvent('request-ar-session');
        window.dispatchEvent(event);
    }

    setARButtonHandler(handler) {
        this.elements.arBtn.addEventListener('click', handler);
    }
}
