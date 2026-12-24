import * as THREE from 'three';
import { InputManager } from './input.js';
import { Car, CAR_SPECS } from './car.js';
import { World } from './world.js';
import { TrafficManager } from './traffic.js';
import { FollowCamera } from './camera.js';
import { UIManager } from './ui.js';

class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        this.garageOpen = false;
        this.selectedCarIndex = 0;
        this.garageSelection = 0;
        this.accumulator = 0;
        this.minimapTimer = 0;
        this.initThreeJS();
        this.initGameObjects();
        this.setupResizeHandler();
        this.clock = new THREE.Clock();
        this.animate();
    }

    initThreeJS() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1800);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;
        this.container.appendChild(this.renderer.domElement);
    }

    initGameObjects() {
        this.input = new InputManager();
        this.world = new World(this.scene);
        this.car = new Car(this.scene, CAR_SPECS[0], this.world.getSpawn());
        this.traffic = new TrafficManager(this.scene, this.world, 10);
        this.followCamera = new FollowCamera(this.camera, this.car);
        this.ui = new UIManager();
        this.ui.setupGarage(CAR_SPECS, index => this.selectCar(index), () => this.closeGarage());
        this.ui.updateVehicle(this.car.spec);
        document.getElementById('garage-toggle').addEventListener('click', () => this.toggleGarage());
        window.addEventListener('wheel', event => this.followCamera.zoom(event.deltaY));
        setTimeout(() => this.ui.hideLoadingScreen(), 500);
    }

    setupResizeHandler() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    toggleGarage() {
        if (this.garageOpen) {
            this.closeGarage();
        } else {
            this.openGarage();
        }
    }

    openGarage() {
        this.garageOpen = true;
        this.accumulator = 0;
        this.input.clear();
        this.garageSelection = this.selectedCarIndex;
        this.ui.openGarage(this.garageSelection);
    }

    closeGarage() {
        this.garageOpen = false;
        this.accumulator = 0;
        this.input.clear();
        this.ui.closeGarage();
    }

    selectCar(index) {
        this.selectedCarIndex = (index + CAR_SPECS.length) % CAR_SPECS.length;
        this.garageSelection = this.selectedCarIndex;
        this.car.setSpec(CAR_SPECS[this.selectedCarIndex]);
        this.ui.updateVehicle(this.car.spec);
        this.ui.setGarageSelection(this.selectedCarIndex);
        this.closeGarage();
        this.ui.showToast(`${this.car.spec.name} selected`);
    }

    moveGarageSelection(direction) {
        this.garageSelection = (this.garageSelection + direction + CAR_SPECS.length) % CAR_SPECS.length;
        this.ui.setGarageSelection(this.garageSelection);
    }

    resetCar() {
        this.car.reset(this.world.getSpawn());
        this.followCamera.update(1);
        this.ui.showToast('Vehicle reset');
    }

    handleInput() {
        if (this.input.wasPressed('KeyG')) this.toggleGarage();
        if (this.input.wasPressed('Escape') && this.garageOpen) this.closeGarage();
        if (this.garageOpen) {
            if (this.input.wasPressed('ArrowLeft') || this.input.wasPressed('KeyA')) this.moveGarageSelection(-1);
            if (this.input.wasPressed('ArrowRight') || this.input.wasPressed('KeyD')) this.moveGarageSelection(1);
            if (this.input.wasPressed('Enter') || this.input.wasPressed('Space')) this.selectCar(this.garageSelection);
            for (let index = 0; index < CAR_SPECS.length; index++) {
                if (this.input.wasPressed(`Digit${index + 1}`)) this.selectCar(index);
            }
            return;
        }
        if (this.input.wasPressed('KeyR')) this.resetCar();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const deltaTime = Math.min(this.clock.getDelta(), 0.05);
        this.handleInput();
        this.world.update(deltaTime);

        if (!this.garageOpen) {
            this.accumulator += deltaTime;
            const step = 1 / 60;
            let steps = 0;
            while (this.accumulator >= step && steps < 4) {
                this.car.update(step, this.input, this.world);
                this.traffic.update(step, this.car);
                this.traffic.resolvePlayerCollisions(this.car);
                this.accumulator -= step;
                steps++;
            }
            if (steps === 4) this.accumulator = 0;
            if (this.car.collisionImpulse > 0.15) {
                this.followCamera.addShake(Math.min(0.35, this.car.collisionImpulse * 0.25));
                this.ui.flashCollision();
                this.car.collisionImpulse = 0;
            }
        } else {
            this.accumulator = 0;
        }

        this.world.updateSunTarget(this.car.position);
        this.followCamera.update(deltaTime);
        this.ui.updateSpeed(this.car.getSpeedKMH(), this.car.getMaxSpeedKMH(), this.car.getGear(), this.car.drifting);
        this.minimapTimer += deltaTime;
        if (this.minimapTimer > 0.1) {
            this.ui.updateMinimap(this.world, this.car, this.traffic);
            this.minimapTimer = 0;
        }
        this.renderer.render(this.scene, this.camera);
        this.input.endFrame();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Game());
} else {
    new Game();
}
