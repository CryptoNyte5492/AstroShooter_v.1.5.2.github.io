import * as THREE from 'three';

export class FollowCamera {
    constructor(camera, car) {
        this.camera = camera;
        this.car = car;
        this.distance = 8;
        this.height = 4;
        this.lookAhead = 5;
        this.currentPosition = new THREE.Vector3();
        this.currentLookAt = new THREE.Vector3();
        this.lerpFactor = 5;
        this.shake = 0;
        this.update(1);
    }

    update(deltaTime) {
        const carPos = this.car.getPosition();
        const carRotation = this.car.getRotation();
        const speedFactor = THREE.MathUtils.clamp(this.car.getSpeedKMH() / 180, 0, 1);
        const distance = this.distance + speedFactor * 2.5;
        const height = this.height + speedFactor * 0.8;
        const behind = new THREE.Vector3(
            -Math.sin(carRotation) * distance,
            height,
            -Math.cos(carRotation) * distance
        );
        const desiredPosition = new THREE.Vector3(
            carPos.x + behind.x,
            Math.max(1.5, carPos.y + behind.y),
            carPos.z + behind.z
        );
        const lookAtTarget = new THREE.Vector3(
            carPos.x + Math.sin(carRotation) * this.lookAhead,
            carPos.y + 1,
            carPos.z + Math.cos(carRotation) * this.lookAhead
        );
        const t = 1 - Math.exp(-this.lerpFactor * deltaTime);
        this.currentPosition.lerp(desiredPosition, t);
        this.currentLookAt.lerp(lookAtTarget, t);
        this.camera.position.copy(this.currentPosition);
        if (this.shake > 0.001) {
            this.camera.position.x += (Math.random() - 0.5) * this.shake;
            this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.5;
            this.camera.position.z += (Math.random() - 0.5) * this.shake;
            this.shake = Math.max(0, this.shake - deltaTime * 2.5);
        }
        this.camera.lookAt(this.currentLookAt);
    }

    addShake(amount) {
        this.shake = Math.max(this.shake, amount);
    }

    zoom(delta) {
        this.distance = THREE.MathUtils.clamp(this.distance + delta * 0.01, 4, 20);
        this.height = THREE.MathUtils.clamp(this.height + delta * 0.005, 2, 10);
    }
}
