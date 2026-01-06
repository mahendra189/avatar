# WebXR AI Avatar Interface

An immersive WebXR application featuring an AI-controlled 3D avatar that performs natural gestures synchronized with speech responses.

## Features

- 🤖 **AI-Powered Conversations**: Integrates with OpenAI GPT-4 or Google Gemini for intelligent responses
- 🎭 **Natural Gestures**: Avatar performs human-like gestures synchronized with speech
- 🗣️ **Text-to-Speech**: Natural voice synthesis with customizable voice, rate, and pitch
- 🥽 **WebXR Support**: Full AR/VR immersion on compatible devices
- 💎 **Premium UI**: Modern glassmorphism design with smooth animations
- 📱 **Responsive**: Works on desktop and mobile browsers

## Setup

### Prerequisites

- Modern web browser with WebXR support (Chrome, Edge, Firefox Reality)
- AI API key (OpenAI or Google Gemini)
- Optional: WebXR-compatible device (Meta Quest, AR-enabled smartphone)

### Installation

1. **Clone or download this repository**

2. **Serve the application locally**

   Using Python:
   ```bash
   python3 -m http.server 8000
   ```

   Using Node.js:
   ```bash
   npx serve .
   ```

   Using PHP:
   ```bash
   php -S localhost:8000
   ```

3. **Open in browser**

   Navigate to `http://localhost:8000`

### Configuration

1. **Click the Settings button** (⚙️ icon in the header)

2. **Configure AI Provider**:
   - Select either "Google Gemini" or "OpenAI GPT-4"
   - Enter your API key

3. **Get API Keys**:
   - **Google Gemini**: https://makersuite.google.com/app/apikey
   - **OpenAI**: https://platform.openai.com/api-keys

4. **Customize Voice Settings**:
   - Select preferred voice
   - Adjust speech rate and pitch
   - Click "Save Settings"

## Usage

### Desktop/Mobile Browser

1. Type your message in the chat input
2. Press Enter or click the send button
3. Watch the avatar respond with natural gestures and speech

### AR Mode (Compatible Devices)

1. Click the AR button (📱 icon in the header)
2. Grant camera permissions
3. Point your device to place the avatar in your environment
4. Interact via the chat interface

### VR Mode (VR Headsets)

1. Open the app in your VR browser (e.g., Firefox Reality, Oculus Browser)
2. Click "Enter VR" when prompted
3. Interact with the avatar in 3D space

## Gesture System

The avatar automatically selects gestures based on conversation context:

- **Greetings**: Wave, nod
- **Explaining**: Open palm, pointing gestures
- **Thinking**: Hand to chin, looking up
- **Emphasizing**: Hand gestures, arm movements
- **Agreeing/Disagreeing**: Nodding, head shaking
- **Idle**: Subtle breathing, natural movements

## Customization

### Avatar Model

Replace `avatar.glb` with your own 3D model:
- Supported format: GLB/GLTF
- Recommended: Include animations for gestures
- Update `CONFIG.avatar` in `config.js` for position/scale

### Gesture Mapping

Edit `CONFIG.gestures.mapping` in `config.js` to customize gesture triggers:

```javascript
mapping: {
  wave: ['hello', 'hi', 'hey'],
  nod: ['yes', 'correct', 'right'],
  // Add your own mappings
}
```

### AI Behavior

Modify `CONFIG.ai.systemPrompt` in `config.js` to change AI personality:

```javascript
systemPrompt: 'You are a helpful AI assistant...'
```

## Browser Compatibility

| Browser | Desktop | Mobile | WebXR AR | WebXR VR |
|---------|---------|--------|----------|----------|
| Chrome  | ✅      | ✅     | ✅       | ✅       |
| Edge    | ✅      | ✅     | ✅       | ✅       |
| Firefox | ✅      | ✅     | ⚠️       | ✅       |
| Safari  | ✅      | ✅     | ❌       | ❌       |

✅ Full support | ⚠️ Limited support | ❌ Not supported

## Troubleshooting

### Avatar not loading
- Ensure `avatar.glb` is in the same directory
- Check browser console for errors
- Verify file permissions

### No speech output
- Check browser audio permissions
- Ensure volume is not muted
- Try different voice in settings

### API errors
- Verify API key is correct
- Check API quota/billing
- Ensure internet connection

### WebXR not available
- Use Chrome or Edge browser
- Check device WebXR compatibility
- Try desktop fallback mode

## Privacy & Security

- API keys are stored locally in browser localStorage
- No data is sent to external servers except AI API calls
- Conversation history is kept in memory only
- Clear browser data to reset all settings

## Technologies

- **Three.js**: 3D rendering and animation
- **WebXR**: AR/VR capabilities
- **Web Speech API**: Text-to-speech synthesis
- **OpenAI/Gemini**: AI conversation
- **Vanilla JavaScript**: No framework dependencies

## License

MIT License - Feel free to use and modify for your projects

## Credits

Created with ❤️ using modern web technologies
