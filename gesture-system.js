// Gesture System - Manages avatar animations and gestures
import { CONFIG } from './config.js';

export class GestureSystem {
    constructor(avatarModel, mixer) {
        this.avatar = avatarModel;
        this.mixer = mixer;
        this.animations = new Map();
        this.currentGesture = null;
        this.isGesturing = false;
        this.idleAnimation = null;

        this.initializeAnimations();
    }

    initializeAnimations() {
        // If the GLB has animations, load them
        if (this.avatar.animations && this.avatar.animations.length > 0) {
            this.avatar.animations.forEach((clip) => {
                this.animations.set(clip.name.toLowerCase(), clip);
            });
            console.log('Loaded animations:', Array.from(this.animations.keys()));
        }

        // Create procedural animations for common gestures
        this.createProceduralAnimations();
    }

    createProceduralAnimations() {
        // These are fallback procedural animations if the GLB doesn't have built-in animations
        // We'll create simple keyframe animations for common gestures

        const proceduralGestures = {
            idle: this.createIdleAnimation(),
            wave: this.createWaveAnimation(),
            nod: this.createNodAnimation(),
            shake: this.createShakeAnimation(),
            think: this.createThinkAnimation(),
            explain: this.createExplainAnimation(),
            point: this.createPointAnimation(),
            shrug: this.createShrugAnimation(),
            celebrate: this.createCelebrateAnimation()
        };

        // Add procedural animations if they don't exist
        Object.entries(proceduralGestures).forEach(([name, animation]) => {
            if (!this.animations.has(name) && animation) {
                this.animations.set(name, animation);
            }
        });
    }

    createIdleAnimation() {
        // Subtle breathing and swaying animation
        const times = [0, 2, 4];
        const values = [0, 0.02, 0]; // Subtle up and down movement

        return this.createSimpleAnimation('idle', times, values);
    }

    createWaveAnimation() {
        // Simple wave gesture
        return null; // Will use avatar's built-in animation or procedural
    }

    createNodAnimation() {
        // Head nod
        return null;
    }

    createShakeAnimation() {
        // Head shake
        return null;
    }

    createThinkAnimation() {
        // Thinking pose
        return null;
    }

    createExplainAnimation() {
        // Explaining gesture
        return null;
    }

    createPointAnimation() {
        // Pointing gesture
        return null;
    }

    createShrugAnimation() {
        // Shrug gesture
        return null;
    }

    createCelebrateAnimation() {
        // Celebration gesture
        return null;
    }

    createSimpleAnimation(name, times, values) {
        // Helper to create simple procedural animations
        // This is a placeholder - actual implementation would use THREE.AnimationClip
        return null;
    }

    selectGestureForText(text) {
        // Analyze text and select appropriate gesture
        const lowerText = text.toLowerCase();

        for (const [gesture, keywords] of Object.entries(CONFIG.gestures.mapping)) {
            for (const keyword of keywords) {
                if (lowerText.includes(keyword)) {
                    return gesture;
                }
            }
        }

        // Default to talking gesture or idle
        return 'idle';
    }

    playGesture(gestureName, duration = CONFIG.gestures.defaultDuration) {
        if (this.isGesturing) {
            // Queue gesture or wait for current to finish
            return;
        }

        const animation = this.animations.get(gestureName);
        if (!animation && this.mixer) {
            console.warn(`Gesture "${gestureName}" not found`);
            return;
        }

        this.isGesturing = true;
        this.currentGesture = gestureName;

        if (this.mixer && animation) {
            const action = this.mixer.clipAction(animation);
            action.reset();
            action.setLoop(THREE.LoopOnce);
            action.clampWhenFinished = true;
            action.play();

            // Return to idle after gesture
            setTimeout(() => {
                this.isGesturing = false;
                this.playIdle();
            }, duration);
        } else {
            // Fallback: use procedural animation
            this.playProceduralGesture(gestureName, duration);
        }
    }

    playProceduralGesture(gestureName, duration) {
        // Simple procedural gesture using avatar rotation/position
        const avatar = this.avatar.scene || this.avatar;

        switch (gestureName) {
            case 'nod':
                this.animateNod(avatar, duration);
                break;
            case 'shake':
                this.animateShake(avatar, duration);
                break;
            case 'wave':
                this.animateWave(avatar, duration);
                break;
            default:
                // Just play idle
                setTimeout(() => {
                    this.isGesturing = false;
                }, duration);
        }
    }

    animateNod(avatar, duration) {
        // Simple head nod animation
        const startRotation = avatar.rotation.x;
        const nodAmount = 0.2;
        const steps = 20;
        const stepDuration = duration / steps;
        let currentStep = 0;

        const nodInterval = setInterval(() => {
            currentStep++;
            const progress = currentStep / steps;
            const angle = Math.sin(progress * Math.PI * 2) * nodAmount;
            avatar.rotation.x = startRotation + angle;

            if (currentStep >= steps) {
                clearInterval(nodInterval);
                avatar.rotation.x = startRotation;
                this.isGesturing = false;
            }
        }, stepDuration);
    }

    animateShake(avatar, duration) {
        // Simple head shake animation
        const startRotation = avatar.rotation.y;
        const shakeAmount = 0.3;
        const steps = 20;
        const stepDuration = duration / steps;
        let currentStep = 0;

        const shakeInterval = setInterval(() => {
            currentStep++;
            const progress = currentStep / steps;
            const angle = Math.sin(progress * Math.PI * 3) * shakeAmount;
            avatar.rotation.y = startRotation + angle;

            if (currentStep >= steps) {
                clearInterval(shakeInterval);
                avatar.rotation.y = startRotation;
                this.isGesturing = false;
            }
        }, stepDuration);
    }

    animateWave(avatar, duration) {
        // Simple wave animation (rotate avatar slightly)
        const startRotation = avatar.rotation.z;
        const waveAmount = 0.15;
        const steps = 30;
        const stepDuration = duration / steps;
        let currentStep = 0;

        const waveInterval = setInterval(() => {
            currentStep++;
            const progress = currentStep / steps;
            const angle = Math.sin(progress * Math.PI * 2) * waveAmount;
            avatar.rotation.z = startRotation + angle;

            if (currentStep >= steps) {
                clearInterval(waveInterval);
                avatar.rotation.z = startRotation;
                this.isGesturing = false;
            }
        }, stepDuration);
    }

    playIdle() {
        if (this.isGesturing) return;

        const idleAnimation = this.animations.get('idle');
        if (this.mixer && idleAnimation) {
            const action = this.mixer.clipAction(idleAnimation);
            action.reset();
            action.setLoop(THREE.LoopRepeat);
            action.play();
        } else {
            // Subtle breathing animation
            this.playBreathingAnimation();
        }
    }

    playBreathingAnimation() {
        // Subtle procedural breathing
        const avatar = this.avatar.scene || this.avatar;
        const breathingIntensity = CONFIG.gestures.idle.breathingIntensity;

        setInterval(() => {
            if (!this.isGesturing) {
                const time = Date.now() * 0.001;
                const breathe = Math.sin(time * 0.5) * breathingIntensity;
                avatar.position.y += breathe;
            }
        }, 50);
    }

    playGestureSequence(text, onGestureChange) {
        // Split text into sentences and play gestures for each
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        let currentIndex = 0;

        const playNext = () => {
            if (currentIndex < sentences.length) {
                const sentence = sentences[currentIndex];
                const gesture = this.selectGestureForText(sentence);

                if (onGestureChange) {
                    onGestureChange(gesture);
                }

                this.playGesture(gesture);
                currentIndex++;

                setTimeout(playNext, CONFIG.gestures.defaultDuration);
            } else {
                // Return to idle
                this.playIdle();
            }
        };

        playNext();
    }

    update(deltaTime) {
        // Update animation mixer
        if (this.mixer) {
            this.mixer.update(deltaTime);
        }
    }

    stopAll() {
        if (this.mixer) {
            this.mixer.stopAllAction();
        }
        this.isGesturing = false;
        this.currentGesture = null;
    }
}
