// Main Application - Three.js scene and WebXR integration
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { CONFIG } from './config.js';
import { GestureSystem } from './gesture-system.js';
import { SpeechController } from './speech-controller.js';
import { AIController } from './ai-controller.js';
import { UIController } from './ui-controller.js';

class AvatarApp {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.avatar = null;
        this.mixer = null;
        this.controls = null;
        this.clock = new THREE.Clock();

        // Controllers
        this.gestureSystem = null;
        this.speechController = null;
        this.aiController = null;
        this.uiController = null;

        // WebXR
        this.xrSession = null;
        this.xrRefSpace = null;

        this.init();
    }

    async init() {
        this.updateLoadingStatus('Initializing 3D scene...');

        // Initialize Three.js
        this.initScene();
        this.initCamera();
        this.initRenderer();
        this.initLights();

        // Initialize controllers
        this.aiController = new AIController();
        this.speechController = new SpeechController();

        // Load avatar
        await this.loadAvatar();

        // Initialize gesture system
        this.gestureSystem = new GestureSystem(this.avatar, this.mixer);

        // Initialize UI
        this.uiController = new UIController(
            this.aiController,
            this.speechController,
            this.gestureSystem
        );

        // Setup WebXR
        this.setupWebXR();

        // Start animation loop
        this.animate();

        // Hide loading screen
        this.uiController.hideLoadingScreen();
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(CONFIG.scene.backgroundColor);

        // Add fog for depth
        this.scene.fog = new THREE.Fog(CONFIG.scene.backgroundColor, 10, 50);
    }

    initCamera() {
        const canvas = document.getElementById('canvas3d');
        const aspect = canvas.clientWidth / canvas.clientHeight;

        this.camera = new THREE.PerspectiveCamera(
            CONFIG.scene.cameraFov,
            aspect,
            CONFIG.scene.cameraNear,
            CONFIG.scene.cameraFar
        );
        this.camera.position.set(0, 1, 2.5); // Adjusted for better framing
    }

    initRenderer() {
        const canvas = document.getElementById('canvas3d');
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true
        });

        // Use canvas dimensions instead of window dimensions
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Enable XR
        this.renderer.xr.enabled = true;

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    initLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            CONFIG.scene.ambientLightIntensity
        );
        this.scene.add(ambientLight);

        // Main directional light
        const directionalLight = new THREE.DirectionalLight(
            0xffffff,
            CONFIG.scene.directionalLightIntensity
        );
        directionalLight.position.set(5, 10, 7.5);
        directionalLight.castShadow = true;
        directionalLight.shadow.camera.near = 0.1;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Fill light
        const fillLight = new THREE.DirectionalLight(0x4cc9f0, 0.3);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);

        // Rim light
        const rimLight = new THREE.DirectionalLight(0x6c63ff, 0.5);
        rimLight.position.set(0, 5, -10);
        this.scene.add(rimLight);
    }

    async loadAvatar() {
        this.updateLoadingStatus('Loading avatar model...');

        return new Promise((resolve, reject) => {
            const loader = new GLTFLoader();

            loader.load(
                CONFIG.avatar.modelPath,
                (gltf) => {
                    this.avatar = gltf;
                    const model = gltf.scene;

                    // Set position and scale
                    model.position.set(
                        0,  // Center horizontally
                        -0.5,  // Slightly lower
                        -1.5   // Closer to camera
                    );
                    model.scale.set(
                        CONFIG.avatar.scale,
                        CONFIG.avatar.scale,
                        CONFIG.avatar.scale
                    );

                    // Enable shadows
                    model.traverse((node) => {
                        if (node.isMesh) {
                            node.castShadow = true;
                            node.receiveShadow = true;
                        }
                    });

                    this.scene.add(model);

                    // Setup animation mixer
                    if (gltf.animations && gltf.animations.length > 0) {
                        this.mixer = new THREE.AnimationMixer(model);
                        console.log('Avatar animations:', gltf.animations.length);
                    }

                    this.updateLoadingStatus('Avatar loaded successfully!');
                    resolve();
                },
                (progress) => {
                    const percent = (progress.loaded / progress.total * 100).toFixed(0);
                    this.updateLoadingStatus(`Loading avatar... ${percent}%`);
                },
                (error) => {
                    console.error('Error loading avatar:', error);
                    this.updateLoadingStatus('Error loading avatar');
                    reject(error);
                }
            );
        });
    }

    setupWebXR() {
        // Check WebXR support
        if ('xr' in navigator) {
            navigator.xr.isSessionSupported('immersive-ar').then((supported) => {
                if (supported) {
                    const arBtn = document.getElementById('ar-btn');
                    arBtn.style.display = 'flex';
                    arBtn.addEventListener('click', () => this.startARSession());
                }
            });

            navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
                if (supported) {
                    console.log('VR supported');
                }
            });
        } else {
            console.log('WebXR not supported');
            // Setup orbit controls for desktop
            this.setupOrbitControls();
        }
    }

    setupOrbitControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 10;
        this.controls.target.set(0, 0, -1.5);
        this.controls.update();
    }

    async startARSession() {
        try {
            const session = await navigator.xr.requestSession('immersive-ar', {
                requiredFeatures: CONFIG.webxr.requiredFeatures,
                optionalFeatures: CONFIG.webxr.optionalFeatures
            });

            this.xrSession = session;
            await this.renderer.xr.setSession(session);

            session.addEventListener('end', () => {
                this.xrSession = null;
            });

            console.log('AR session started');
        } catch (error) {
            console.error('Failed to start AR session:', error);
            alert('Failed to start AR session. Make sure you\'re on a compatible device.');
        }
    }

    animate() {
        // Use XR animation loop if in XR session
        this.renderer.setAnimationLoop(() => this.render());
    }

    render() {
        const deltaTime = this.clock.getDelta();

        // Update controls
        if (this.controls) {
            this.controls.update();
        }

        // Update gesture system
        if (this.gestureSystem) {
            this.gestureSystem.update(deltaTime);
        }

        // Render scene
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        const canvas = document.getElementById('canvas3d');
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    updateLoadingStatus(status) {
        const statusElement = document.getElementById('loading-status');
        if (statusElement) {
            statusElement.textContent = status;
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new AvatarApp();
    });
} else {
    new AvatarApp();
}
