import * as THREE from 'three';

export class FollowCamera {
    constructor(camera, car) {
        this.camera = camera;
        this.car = car;
        
        // Camera settings
        this.distance = 8;
        this.height = 4;
        this.lookAhead = 5;
        
        // Smooth follow
        this.currentPosition = new THREE.Vector3();
        this.currentLookAt = new THREE.Vector3();
        this.lerpFactor = 5;
        
        // Initialize
        this.update(1);
    }

    update(deltaTime) {
        const carPos = this.car.getPosition();
        const carRotation = this.car.getRotation();
        
        // Calculate desired camera position behind the car
        const behind = new THREE.Vector3(
            -Math.sin(carRotation) * this.distance,
            this.height,
            -Math.cos(carRotation) * this.distance
        );
        
        const desiredPosition = new THREE.Vector3(
            carPos.x + behind.x,
            carPos.y + behind.y,
            carPos.z + behind.z
        );
        
        // Look ahead of the car
        const lookAtTarget = new THREE.Vector3(
            carPos.x + Math.sin(carRotation) * this.lookAhead,
            carPos.y + 1,
            carPos.z + Math.cos(carRotation) * this.lookAhead
        );
        
        // Smooth interpolation
        const t = 1 - Math.exp(-this.lerpFactor * deltaTime);
        this.currentPosition.lerp(desiredPosition, t);
        this.currentLookAt.lerp(lookAtTarget, t);
        
        this.camera.position.copy(this.currentPosition);
        this.camera.lookAt(this.currentLookAt);
    }

    // Allow mouse wheel zoom
    zoom(delta) {
        this.distance = THREE.MathUtils.clamp(this.distance + delta * 0.01, 4, 20);
        this.height = THREE.MathUtils.clamp(this.height + delta * 0.005, 2, 10);
    }
}
