export class InputManager {
    constructor() {
        this.keys = {};
        this.setupEventListeners();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    isKeyPressed(code) {
        return this.keys[code] === true;
    }

    getThrottle() {
        return this.isKeyPressed('KeyW') ? 1 : 0;
    }

    getBrake() {
        return this.isKeyPressed('KeyS') ? 1 : 0;
    }

    getSteerLeft() {
        return this.isKeyPressed('KeyA') ? 1 : 0;
    }

    getSteerRight() {
        return this.isKeyPressed('KeyD') ? 1 : 0;
    }

    getHandbrake() {
        return this.isKeyPressed('Space') ? 1 : 0;
    }

    getSteeringInput() {
        const left = this.getSteerLeft();
        const right = this.getSteerRight();
        return right - left;
    }
}
