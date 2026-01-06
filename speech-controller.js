// Speech Controller - Manages text-to-speech synthesis
import { CONFIG } from './config.js';

export class SpeechController {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voices = [];
        this.currentUtterance = null;
        this.isSpeaking = false;
        this.onSpeechStart = null;
        this.onSpeechEnd = null;
        this.onWordBoundary = null;

        this.loadVoices();
    }

    loadVoices() {
        // Load available voices
        this.voices = this.synth.getVoices();

        // Chrome loads voices asynchronously
        if (this.voices.length === 0) {
            this.synth.onvoiceschanged = () => {
                this.voices = this.synth.getVoices();
                console.log('Loaded voices:', this.voices.length);
            };
        }
    }

    getVoices() {
        return this.voices;
    }

    getVoiceByName(name) {
        return this.voices.find(voice => voice.name === name) || this.voices[0];
    }

    getDefaultVoice() {
        // Try to find a good default voice
        const preferredVoices = [
            'Google US English',
            'Microsoft David - English (United States)',
            'Alex',
            'Samantha'
        ];

        for (const voiceName of preferredVoices) {
            const voice = this.voices.find(v => v.name.includes(voiceName));
            if (voice) return voice;
        }

        // Fallback to first English voice
        return this.voices.find(v => v.lang.startsWith('en')) || this.voices[0];
    }

    speak(text, options = {}) {
        return new Promise((resolve, reject) => {
            // Stop any current speech
            this.stop();

            if (!text || text.trim() === '') {
                resolve();
                return;
            }

            // Create utterance
            const utterance = new SpeechSynthesisUtterance(text);

            // Set voice
            const voiceName = options.voice || CONFIG.speech.voice;
            const voice = this.getVoiceByName(voiceName) || this.getDefaultVoice();
            utterance.voice = voice;

            // Set speech parameters
            utterance.rate = options.rate || CONFIG.speech.rate;
            utterance.pitch = options.pitch || CONFIG.speech.pitch;
            utterance.volume = options.volume || CONFIG.speech.volume;

            // Event handlers
            utterance.onstart = () => {
                this.isSpeaking = true;
                if (this.onSpeechStart) {
                    this.onSpeechStart();
                }
            };

            utterance.onend = () => {
                this.isSpeaking = false;
                this.currentUtterance = null;
                if (this.onSpeechEnd) {
                    this.onSpeechEnd();
                }
                resolve();
            };

            utterance.onerror = (event) => {
                this.isSpeaking = false;
                this.currentUtterance = null;
                console.error('Speech synthesis error:', event);
                reject(event);
            };

            // Word boundary for gesture synchronization
            utterance.onboundary = (event) => {
                if (this.onWordBoundary && event.name === 'word') {
                    const word = text.substr(event.charIndex, event.charLength);
                    if (this.onWordBoundary) {
                        this.onWordBoundary(word, event.charIndex);
                    }
                }
            };

            this.currentUtterance = utterance;
            this.synth.speak(utterance);
        });
    }

    speakWithGestures(text, gestureSystem) {
        // Split text into sentences for gesture synchronization
        const sentences = this.splitIntoSentences(text);

        return new Promise(async (resolve) => {
            for (let i = 0; i < sentences.length; i++) {
                const sentence = sentences[i];

                // Select and play gesture for this sentence
                if (gestureSystem) {
                    const gesture = gestureSystem.selectGestureForText(sentence);
                    gestureSystem.playGesture(gesture);
                }

                // Speak the sentence
                await this.speak(sentence);

                // Small pause between sentences
                if (i < sentences.length - 1) {
                    await this.pause(300);
                }
            }

            resolve();
        });
    }

    splitIntoSentences(text) {
        // Split text into sentences
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        return sentences.map(s => s.trim()).filter(s => s.length > 0);
    }

    pause(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    stop() {
        if (this.synth.speaking) {
            this.synth.cancel();
        }
        this.isSpeaking = false;
        this.currentUtterance = null;
    }

    setSpeechStartCallback(callback) {
        this.onSpeechStart = callback;
    }

    setSpeechEndCallback(callback) {
        this.onSpeechEnd = callback;
    }

    setWordBoundaryCallback(callback) {
        this.onWordBoundary = callback;
    }

    updateConfig(config) {
        if (config.voice) CONFIG.speech.voice = config.voice;
        if (config.rate) CONFIG.speech.rate = config.rate;
        if (config.pitch) CONFIG.speech.pitch = config.pitch;
        if (config.volume) CONFIG.speech.volume = config.volume;
    }
}
