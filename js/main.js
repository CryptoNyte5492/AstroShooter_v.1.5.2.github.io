import * as THREE from 'three';
import { InputManager } from './input.js';
import { Car } from './car.js';
import { World } from './world.js';
import { FollowCamera } from './camera.js';
import { UIManager } from './ui.js';

class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        
        this.initThreeJS();
        this.initGameObjects();
        this.setupResizeHandler();
        
        this.clock = new THREE.Clock();
        this.animate();
    }

    initThreeJS() {
        this.scene = new THREE.Scene();
        
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        this.container.appendChild(this.renderer.domElement);
    }

    initGameObjects() {
        this.input = new InputManager();
        this.world = new World(this.scene);
        this.car = new Car(this.scene);
        this.followCamera = new FollowCamera(this.camera, this.car);
        this.ui = new UIManager();
        
        // Add mouse wheel zoom to camera
        window.addEventListener('wheel', (e) => {
            this.followCamera.zoom(e.deltaY);
        });
        
        // Hide loading screen after a short delay
        setTimeout(() => {
            this.ui.hideLoadingScreen();
        }, 1000);
    }

    setupResizeHandler() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const deltaTime = Math.min(this.clock.getDelta(), 0.1);
        
        // Update car physics
        this.car.update(deltaTime, this.input);
        
        // Update camera
        this.followCamera.update(deltaTime);
        
        // Update UI
        this.ui.updateSpeed(this.car.getSpeedKMH());
        
        // Render
        this.renderer.render(this.scene, this.camera);
    }
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Game());
} else {
    new Game();
}
