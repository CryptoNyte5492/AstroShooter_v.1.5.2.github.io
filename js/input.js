export class InputManager {
    constructor() {
        this.keys = {};
        this.pressed = new Set();
        this.setupEventListeners();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (event) => {
            if (!this.keys[event.code]) {
                this.pressed.add(event.code);
            }
            this.keys[event.code] = true;
            if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) {
                event.preventDefault();
            }
        });

        window.addEventListener('keyup', (event) => {
            this.keys[event.code] = false;
        });

        window.addEventListener('blur', () => this.clear());
    }

    clear() {
        this.keys = {};
        this.pressed.clear();
    }

    endFrame() {
        this.pressed.clear();
    }

    isKeyPressed(code) {
        return this.keys[code] === true;
    }

    wasPressed(code) {
        return this.pressed.has(code);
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
        return this.getSteerRight() - this.getSteerLeft();
    }
}
