// Configuration for WebXR AI Avatar Application
export const CONFIG = {
  // AI API Configuration
  ai: {
    provider: 'openrouter', // 'openai', 'gemini', or 'openrouter'
    apiKey: '', // Will be set by user in UI
    model: 'openai/gpt-4o-mini-2024-07-18', // or 'gpt-4', 'gemini-pro', 'openai/gpt-oss-20b:free'
    maxTokens: 500,
    temperature: 0.7,
    systemPrompt: 'You are a helpful AI assistant having a natural conversation. Keep responses conversational and concise (2-3 sentences typically).'
  },

  // Speech Synthesis Configuration
  speech: {
    enabled: true,
    voice: 'Google US English', // Will be selected from available voices
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0
  },

  // Gesture Animation Configuration
  gestures: {
    // Gesture duration in milliseconds
    defaultDuration: 2000,
    transitionDuration: 500,

    // Gesture types and their trigger keywords
    mapping: {
      wave: ['hello', 'hi', 'hey', 'greetings', 'welcome'],
      nod: ['yes', 'correct', 'right', 'agree', 'exactly'],
      shake: ['no', 'not', 'wrong', 'disagree', 'never'],
      think: ['think', 'consider', 'maybe', 'perhaps', 'wondering'],
      explain: ['because', 'therefore', 'so', 'thus', 'means'],
      point: ['this', 'that', 'here', 'there', 'look'],
      shrug: ['don\'t know', 'not sure', 'maybe', 'uncertain'],
      celebrate: ['great', 'awesome', 'excellent', 'wonderful', 'amazing']
    },

    // Idle animation settings
    idle: {
      breathingIntensity: 0.02,
      swayIntensity: 0.01,
      blinkInterval: 3000
    }
  },

  // Avatar Configuration
  avatar: {
    modelPath: './avatar.glb',
    scale: 1.0,
    position: { x: 0, y: -1, z: -2 },
    rotation: { x: 0, y: 0, z: 0 }
  },

  // Scene Configuration
  scene: {
    backgroundColor: 0x1a1a2e,
    ambientLightIntensity: 0.5,
    directionalLightIntensity: 0.8,
    cameraFov: 75,
    cameraNear: 0.1,
    cameraFar: 1000
  },

  // WebXR Configuration
  webxr: {
    mode: 'immersive-ar', // 'immersive-ar' or 'immersive-vr'
    requiredFeatures: ['local-floor'],
    optionalFeatures: ['hand-tracking', 'hit-test']
  },

  // UI Configuration
  ui: {
    maxMessageHistory: 50,
    typingIndicatorDelay: 500,
    messageAnimationDuration: 300
  }
};

// API Endpoints
export const API_ENDPOINTS = {
  openai: 'https://api.openai.com/v1/chat/completions',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions'
};
