import * as THREE from 'three';

export class Car {
    constructor(scene) {
        this.scene = scene;
        
        // Physics properties
        this.position = new THREE.Vector3(0, 0.5, 0);
        this.rotation = 0; // Y-axis rotation (heading)
        this.velocity = new THREE.Vector3();
        this.speed = 0; // Forward speed (m/s)
        this.steeringAngle = 0;
        
        // Car parameters
        this.maxSpeed = 50; // m/s (~180 km/h)
        this.maxReverseSpeed = -10;
        this.acceleration = 15; // m/s²
        this.brakingForce = 25; // m/s²
        this.drag = 0.5;
        this.rollingResistance = 2;
        this.maxSteeringAngle = Math.PI / 6; // 30 degrees
        this.steeringSpeed = 3;
        this.wheelbase = 2.5;
        
        // Vehicle dimensions
        this.carWidth = 2;
        this.carLength = 4;
        this.carHeight = 1.2;
        
        this.createCar();
    }

    createCar() {
        this.carGroup = new THREE.Group();
        
        // Car body - main chassis
        const bodyGeometry = new THREE.BoxGeometry(this.carWidth, 0.6, this.carLength);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xff0044,
            metalness: 0.7,
            roughness: 0.3,
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.5;
        body.castShadow = true;
        body.receiveShadow = true;
        this.carGroup.add(body);
        
        // Cabin/roof
        const cabinGeometry = new THREE.BoxGeometry(this.carWidth * 0.8, 0.5, this.carLength * 0.4);
        const cabinMaterial = new THREE.MeshStandardMaterial({
            color: 0x222222,
            metalness: 0.9,
            roughness: 0.1,
        });
        const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
        cabin.position.set(0, 1, -0.2);
        cabin.castShadow = true;
        this.carGroup.add(cabin);
        
        // Windows
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x88ccff,
            metalness: 0.9,
            roughness: 0.05,
            transparent: true,
            opacity: 0.7,
        });
        
        // Front windshield
        const windshieldGeo = new THREE.BoxGeometry(this.carWidth * 0.75, 0.4, 0.05);
        const windshield = new THREE.Mesh(windshieldGeo, windowMaterial);
        windshield.position.set(0, 1, 0.8);
        windshield.rotation.x = -0.3;
        this.carGroup.add(windshield);
        
        // Rear window
        const rearWindow = new THREE.Mesh(windshieldGeo, windowMaterial);
        rearWindow.position.set(0, 1, -1.2);
        rearWindow.rotation.x = 0.3;
        this.carGroup.add(rearWindow);
        
        // Side windows
        const sideWindowGeo = new THREE.BoxGeometry(0.05, 0.35, this.carLength * 0.35);
        const leftWindow = new THREE.Mesh(sideWindowGeo, windowMaterial);
        leftWindow.position.set(-this.carWidth * 0.4, 1, -0.2);
        this.carGroup.add(leftWindow);
        
        const rightWindow = new THREE.Mesh(sideWindowGeo, windowMaterial);
        rightWindow.position.set(this.carWidth * 0.4, 1, -0.2);
        this.carGroup.add(rightWindow);
        
        // Wheels
        this.wheels = [];
        const wheelGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16);
        const wheelMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.9,
        });
        const rimGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 8);
        const rimMaterial = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            metalness: 0.9,
            roughness: 0.2,
        });
        
        const wheelPositions = [
            { x: -this.carWidth / 2, z: this.carLength / 2 - 0.8, isFront: true },  // Front left
            { x: this.carWidth / 2, z: this.carLength / 2 - 0.8, isFront: true },   // Front right
            { x: -this.carWidth / 2, z: -this.carLength / 2 + 0.8, isFront: false }, // Rear left
            { x: this.carWidth / 2, z: -this.carLength / 2 + 0.8, isFront: false },  // Rear right
        ];
        
        wheelPositions.forEach(pos => {
            const wheelGroup = new THREE.Group();
            
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.castShadow = true;
            wheelGroup.add(wheel);
            
            const rim = new THREE.Mesh(rimGeometry, rimMaterial);
            rim.rotation.z = Math.PI / 2;
            wheelGroup.add(rim);
            
            wheelGroup.position.set(pos.x, 0.35, pos.z);
            wheelGroup.userData = { isFront: pos.isFront, wheel, rim };
            
            this.wheels.push(wheelGroup);
            this.carGroup.add(wheelGroup);
        });
        
        // Headlights
        const headlightGeometry = new THREE.SphereGeometry(0.12, 8, 8);
        const headlightMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffaa,
            emissive: 0xffffaa,
            emissiveIntensity: 0.5,
        });
        
        const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        leftHeadlight.position.set(-0.6, 0.5, this.carLength / 2);
        this.carGroup.add(leftHeadlight);
        
        const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        rightHeadlight.position.set(0.6, 0.5, this.carLength / 2);
        this.carGroup.add(rightHeadlight);
        
        // Taillights
        const taillightMaterial = new THREE.MeshStandardMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 0.5,
        });
        
        const leftTaillight = new THREE.Mesh(headlightGeometry, taillightMaterial);
        leftTaillight.position.set(-0.6, 0.5, -this.carLength / 2);
        this.carGroup.add(leftTaillight);
        
        const rightTaillight = new THREE.Mesh(headlightGeometry, taillightMaterial);
        rightTaillight.position.set(0.6, 0.5, -this.carLength / 2);
        this.carGroup.add(rightTaillight);
        
        // Spoiler
        const spoilerGeometry = new THREE.BoxGeometry(this.carWidth * 0.9, 0.05, 0.3);
        const spoilerMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
        const spoiler = new THREE.Mesh(spoilerGeometry, spoilerMaterial);
        spoiler.position.set(0, 1.1, -this.carLength / 2 + 0.2);
        spoiler.castShadow = true;
        this.carGroup.add(spoiler);
        
        // Spoiler supports
        const supportGeo = new THREE.BoxGeometry(0.05, 0.3, 0.05);
        const leftSupport = new THREE.Mesh(supportGeo, spoilerMaterial);
        leftSupport.position.set(-0.7, 0.95, -this.carLength / 2 + 0.2);
        this.carGroup.add(leftSupport);
        
        const rightSupport = new THREE.Mesh(supportGeo, spoilerMaterial);
        rightSupport.position.set(0.7, 0.95, -this.carLength / 2 + 0.2);
        this.carGroup.add(rightSupport);
        
        this.carGroup.position.copy(this.position);
        this.scene.add(this.carGroup);
    }

    update(deltaTime, input) {
        // Update steering
        const steerInput = input.getSteeringInput();
        const targetSteering = steerInput * this.maxSteeringAngle;
        this.steeringAngle += (targetSteering - this.steeringAngle) * this.steeringSpeed * deltaTime;
        this.steeringAngle = THREE.MathUtils.clamp(
            this.steeringAngle,
            -this.maxSteeringAngle,
            this.maxSteeringAngle
        );
        
        // Throttle and brake
        const throttle = input.getThrottle();
        const brake = input.getBrake();
        const handbrake = input.getHandbrake();
        
        // Acceleration
        if (throttle > 0) {
            if (this.speed < this.maxSpeed) {
                this.speed += this.acceleration * throttle * deltaTime;
            }
        }
        
        // Braking / Reverse
        if (brake > 0) {
            if (this.speed > 0) {
                this.speed -= this.brakingForce * brake * deltaTime;
            } else if (this.speed > this.maxReverseSpeed) {
                this.speed -= this.acceleration * 0.5 * brake * deltaTime;
            }
        }
        
        // Handbrake
        if (handbrake > 0) {
            this.speed *= (1 - 3 * deltaTime);
        }
        
        // Drag and rolling resistance
        if (throttle === 0 && brake === 0) {
            const resistance = this.rollingResistance * deltaTime;
            if (Math.abs(this.speed) > resistance) {
                this.speed -= Math.sign(this.speed) * resistance;
            } else {
                this.speed = 0;
            }
        }
        
        // Aerodynamic drag
        this.speed -= this.speed * Math.abs(this.speed) * this.drag * 0.001 * deltaTime;
        
        // Clamp speed
        this.speed = THREE.MathUtils.clamp(this.speed, this.maxReverseSpeed, this.maxSpeed);
        
        // Steering effect (bicycle model)
        if (Math.abs(this.speed) > 0.1) {
            const turnRadius = this.wheelbase / Math.tan(Math.abs(this.steeringAngle));
            const angularVelocity = this.speed / turnRadius;
            this.rotation += angularVelocity * Math.sign(this.steeringAngle) * Math.sign(this.speed) * deltaTime;
        }
        
        // Update position
        const forward = new THREE.Vector3(
            Math.sin(this.rotation),
            0,
            Math.cos(this.rotation)
        );
        this.position.add(forward.multiplyScalar(this.speed * deltaTime));
        
        // Update car mesh
        this.carGroup.position.copy(this.position);
        this.carGroup.rotation.y = this.rotation;
        
        // Animate wheels
        this.wheels.forEach(wheelGroup => {
            const { isFront, wheel, rim } = wheelGroup.userData;
            
            // Rotate wheels based on speed
            const wheelRotation = this.speed * deltaTime / 0.35;
            wheel.rotation.x += wheelRotation;
            rim.rotation.x += wheelRotation;
            
            // Steer front wheels
            if (isFront) {
                wheelGroup.rotation.y = this.steeringAngle;
            }
        });
        
        // Brake light effect
        const taillights = this.carGroup.children.filter(c => 
            c.material && c.material.emissive && c.material.emissive.r > 0.5
        );
        taillights.forEach(light => {
            light.material.emissiveIntensity = brake > 0 ? 1 : 0.5;
        });
    }

    getSpeedKMH() {
        return Math.abs(this.speed) * 3.6;
    }

    getPosition() {
        return this.position;
    }

    getRotation() {
        return this.rotation;
    }
}
