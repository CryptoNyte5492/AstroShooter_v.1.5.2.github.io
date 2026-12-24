import * as THREE from 'three';

export const CAR_SPECS = [
    {
        id: 'phantom',
        name: 'Phantom GT',
        category: 'Sport',
        color: 0xff0044,
        accent: 0x181818,
        maxSpeed: 50,
        acceleration: 15,
        brakingForce: 25,
        handling: 1,
        grip: 7,
        driftGrip: 1.4,
        maxSteeringAngle: Math.PI / 6,
        steeringSpeed: 5,
        wheelbase: 2.5,
        width: 2,
        length: 4,
        wheelRadius: 0.35,
        style: 'sport'
    },
    {
        id: 'thunder',
        name: 'Thunder V8',
        category: 'Muscle',
        color: 0xf28c28,
        accent: 0x202020,
        maxSpeed: 54,
        acceleration: 19,
        brakingForce: 27,
        handling: 0.86,
        grip: 5.8,
        driftGrip: 1,
        maxSteeringAngle: Math.PI / 5.5,
        steeringSpeed: 4.5,
        wheelbase: 2.8,
        width: 2.1,
        length: 4.7,
        wheelRadius: 0.38,
        style: 'muscle'
    },
    {
        id: 'ridge',
        name: 'Ridge Rally',
        category: 'Rally',
        color: 0x28a778,
        accent: 0xf4f4f4,
        maxSpeed: 45,
        acceleration: 16,
        brakingForce: 28,
        handling: 1.18,
        grip: 8.2,
        driftGrip: 1.8,
        maxSteeringAngle: Math.PI / 5,
        steeringSpeed: 6,
        wheelbase: 2.4,
        width: 1.9,
        length: 4.1,
        wheelRadius: 0.42,
        style: 'rally'
    },
    {
        id: 'aurelia',
        name: 'Aurelia LX',
        category: 'Luxury',
        color: 0xd8dee9,
        accent: 0x33383f,
        maxSpeed: 49,
        acceleration: 13,
        brakingForce: 28,
        handling: 0.92,
        grip: 8.5,
        driftGrip: 2,
        maxSteeringAngle: Math.PI / 6.5,
        steeringSpeed: 4.8,
        wheelbase: 2.9,
        width: 2.05,
        length: 4.8,
        wheelRadius: 0.36,
        style: 'luxury'
    },
    {
        id: 'nova',
        name: 'Nova X',
        category: 'Hyper',
        color: 0x7c4dff,
        accent: 0x00e5ff,
        maxSpeed: 68,
        acceleration: 23,
        brakingForce: 34,
        handling: 1.08,
        grip: 7.5,
        driftGrip: 1.2,
        maxSteeringAngle: Math.PI / 7,
        steeringSpeed: 5.5,
        wheelbase: 2.7,
        width: 2.05,
        length: 4.5,
        wheelRadius: 0.37,
        style: 'hyper'
    },
    {
        id: 'terra',
        name: 'Terra 4x4',
        category: 'Off-road',
        color: 0xd6b25e,
        accent: 0x3b3b32,
        maxSpeed: 40,
        acceleration: 14,
        brakingForce: 25,
        handling: 1.12,
        grip: 7,
        driftGrip: 2.2,
        maxSteeringAngle: Math.PI / 5,
        steeringSpeed: 5.5,
        wheelbase: 2.8,
        width: 2.2,
        length: 4.5,
        wheelRadius: 0.48,
        style: 'offroad'
    },
    {
        id: 'retro',
        name: 'Retro 88',
        category: 'Classic',
        color: 0x2a9d8f,
        accent: 0xf1e3c6,
        maxSpeed: 42,
        acceleration: 12,
        brakingForce: 23,
        handling: 0.95,
        grip: 6.5,
        driftGrip: 1.3,
        maxSteeringAngle: Math.PI / 5.5,
        steeringSpeed: 4.2,
        wheelbase: 2.6,
        width: 1.95,
        length: 4.3,
        wheelRadius: 0.36,
        style: 'classic'
    },
    {
        id: 'volt',
        name: 'Volt EV',
        category: 'Electric',
        color: 0x00a6fb,
        accent: 0xe8f7ff,
        maxSpeed: 58,
        acceleration: 21,
        brakingForce: 32,
        handling: 1.04,
        grip: 8,
        driftGrip: 1.6,
        maxSteeringAngle: Math.PI / 6.5,
        steeringSpeed: 5.8,
        wheelbase: 2.7,
        width: 2,
        length: 4.4,
        wheelRadius: 0.36,
        style: 'electric'
    }
];

const carGeometryCache = new Map();
const carMaterialCache = new Map();

function carBoxGeometry() {
    if (!carGeometryCache.has('box')) {
        carGeometryCache.set('box', new THREE.BoxGeometry(1, 1, 1));
    }
    return carGeometryCache.get('box');
}

function carCylinderGeometry(radius, width) {
    const key = `wheel-${radius}-${width}`;
    if (!carGeometryCache.has(key)) {
        carGeometryCache.set(key, new THREE.CylinderGeometry(radius, radius, width, 12));
    }
    return carGeometryCache.get(key);
}

function carSphereGeometry(radius, widthSegments = 8, heightSegments = 6) {
    const key = `sphere-${radius}-${widthSegments}-${heightSegments}`;
    if (!carGeometryCache.has(key)) {
        carGeometryCache.set(key, new THREE.SphereGeometry(radius, widthSegments, heightSegments));
    }
    return carGeometryCache.get(key);
}

function carMaterial(color, options = {}) {
    const key = `${color}-${options.metalness || 0}-${options.roughness || 0.5}-${options.transparent || false}`;
    if (!carMaterialCache.has(key)) {
        carMaterialCache.set(key, new THREE.MeshStandardMaterial({
            color,
            metalness: options.metalness || 0,
            roughness: options.roughness || 0.5,
            transparent: options.transparent || false,
            opacity: options.opacity || 1
        }));
    }
    return carMaterialCache.get(key);
}

function carAddBox(parent, material, width, height, depth, x, y, z) {
    const mesh = new THREE.Mesh(carBoxGeometry(), material);
    mesh.scale.set(width, height, depth);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

export function createCarMesh(spec, detailed = true) {
    const group = new THREE.Group();
    const bodyGroup = new THREE.Group();
    const wheels = [];
    const taillights = [];
    const radius = spec.wheelRadius;
    const width = spec.width;
    const length = spec.length;
    const bodyMaterial = carMaterial(spec.color, { metalness: 0.65, roughness: 0.28 });
    const accentMaterial = carMaterial(spec.accent, { metalness: 0.55, roughness: 0.35 });
    const glassMaterial = carMaterial(0x83c9e8, { metalness: 0.8, roughness: 0.12 });
    const tireMaterial = carMaterial(0x151515, { roughness: 0.95 });
    const rimMaterial = carMaterial(0xc4c9ce, { metalness: 0.85, roughness: 0.2 });

    carAddBox(bodyGroup, bodyMaterial, width, 0.55, length, 0, radius + 0.35, 0);
    carAddBox(bodyGroup, accentMaterial, width * 1.01, 0.16, length * 0.92, 0, radius + 0.12, 0);

    const cabinLength = spec.style === 'luxury' ? length * 0.48 : length * 0.4;
    const cabinHeight = spec.style === 'offroad' ? 0.65 : 0.5;
    carAddBox(bodyGroup, bodyMaterial, width * 0.78, cabinHeight, cabinLength, 0, radius + 0.85, -length * 0.08);
    carAddBox(bodyGroup, glassMaterial, width * 0.79, cabinHeight * 0.55, 0.06, 0, radius + 0.9, cabinLength * 0.42 - length * 0.08);
    carAddBox(bodyGroup, glassMaterial, width * 0.79, cabinHeight * 0.5, 0.06, 0, radius + 0.88, -cabinLength * 0.55 - length * 0.08);

    if (detailed) {
        carAddBox(bodyGroup, glassMaterial, 0.05, cabinHeight * 0.48, cabinLength * 0.82, -width * 0.4, radius + 0.9, -length * 0.08);
        carAddBox(bodyGroup, glassMaterial, 0.05, cabinHeight * 0.48, cabinLength * 0.82, width * 0.4, radius + 0.9, -length * 0.08);
        carAddBox(bodyGroup, accentMaterial, width * 0.92, 0.12, 0.18, 0, radius + 0.25, length * 0.48);
        carAddBox(bodyGroup, accentMaterial, width * 0.92, 0.12, 0.18, 0, radius + 0.25, -length * 0.48);
    }

    if (spec.style === 'sport' || spec.style === 'hyper' || spec.style === 'muscle') {
        carAddBox(bodyGroup, accentMaterial, width * 0.9, 0.08, 0.35, 0, radius + 0.95, -length * 0.43);
        carAddBox(bodyGroup, accentMaterial, 0.08, 0.35, 0.08, -width * 0.32, radius + 0.72, -length * 0.43);
        carAddBox(bodyGroup, accentMaterial, 0.08, 0.35, 0.08, width * 0.32, radius + 0.72, -length * 0.43);
    }

    if (spec.style === 'offroad' || spec.style === 'rally') {
        carAddBox(bodyGroup, accentMaterial, width * 0.65, 0.12, 0.15, 0, radius + 1.25, -length * 0.08);
        for (let x of [-0.25, 0, 0.25]) {
            const lamp = new THREE.Mesh(carSphereGeometry(0.09, 6, 4), carMaterial(0xffffcc, { metalness: 0.2, roughness: 0.3 }));
            lamp.position.set(width * x, radius + 1.25, length * 0.28);
            bodyGroup.add(lamp);
        }
    }

    const headlightMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffcc,
        emissive: 0xffffaa,
        emissiveIntensity: 0.65
    });
    const taillightMaterial = new THREE.MeshStandardMaterial({
        color: 0xff2222,
        emissive: 0xff0000,
        emissiveIntensity: 0.45
    });
    taillights.push(taillightMaterial);

    for (let side of [-1, 1]) {
        const headlight = new THREE.Mesh(carSphereGeometry(0.11), headlightMaterial);
        headlight.position.set(side * width * 0.32, radius + 0.4, length * 0.5);
        bodyGroup.add(headlight);
        const taillight = new THREE.Mesh(carSphereGeometry(0.1), taillightMaterial);
        taillight.position.set(side * width * 0.32, radius + 0.4, -length * 0.5);
        bodyGroup.add(taillight);
    }

    const wheelPositions = [
        { x: -width / 2, z: length / 2 - 0.75, front: true },
        { x: width / 2, z: length / 2 - 0.75, front: true },
        { x: -width / 2, z: -length / 2 + 0.75, front: false },
        { x: width / 2, z: -length / 2 + 0.75, front: false }
    ];

    for (let position of wheelPositions) {
        const wheelGroup = new THREE.Group();
        const wheel = new THREE.Mesh(carCylinderGeometry(radius, 0.25), tireMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheel.castShadow = true;
        wheelGroup.add(wheel);
        if (detailed) {
            const rim = new THREE.Mesh(carCylinderGeometry(radius * 0.55, 0.26), rimMaterial);
            rim.rotation.z = Math.PI / 2;
            wheelGroup.add(rim);
        }
        wheelGroup.position.set(position.x, radius, position.z);
        wheelGroup.userData = { front: position.front, wheel };
        wheels.push(wheelGroup);
        group.add(wheelGroup);
    }

    group.add(bodyGroup);
    group.userData = { bodyGroup, wheels, taillights };
    return { group, bodyGroup, wheels, taillights };
}

export class Car {
    constructor(scene, spec = CAR_SPECS[0], options = {}) {
        this.scene = scene;
        this.spec = spec;
        this.position = new THREE.Vector3(options.x || 0, 0.08, options.z || 0);
        this.heading = options.heading || 0;
        this.velocity = new THREE.Vector3();
        this.steeringAngle = 0;
        this.forwardSpeed = 0;
        this.lateralSpeed = 0;
        this.collisionImpulse = 0;
        this.drifting = false;
        this.collisionRadius = Math.max(spec.width, spec.length) * 0.32;
        this.createCar();
    }

    createCar() {
        if (this.carGroup) {
            this.scene.remove(this.carGroup);
        }
        const model = createCarMesh(this.spec, true);
        this.carGroup = model.group;
        this.bodyGroup = model.bodyGroup;
        this.wheels = model.wheels;
        this.taillights = model.taillights;
        this.collisionRadius = Math.max(this.spec.width, this.spec.length) * 0.32;
        this.syncMesh();
        this.scene.add(this.carGroup);
    }

    setSpec(spec) {
        this.position.y = 0.08;
        this.spec = spec;
        this.velocity.set(0, 0, 0);
        this.forwardSpeed = 0;
        this.lateralSpeed = 0;
        this.steeringAngle = 0;
        this.drifting = false;
        this.collisionImpulse = 0;
        this.createCar();
    }

    getForward(target = new THREE.Vector3()) {
        return target.set(Math.sin(this.heading), 0, Math.cos(this.heading));
    }

    getRight(target = new THREE.Vector3()) {
        return target.set(Math.cos(this.heading), 0, -Math.sin(this.heading));
    }

    update(deltaTime, input, world) {
        const throttle = input.getThrottle();
        const brake = input.getBrake();
        const handbrake = input.getHandbrake();
        const steerInput = input.getSteeringInput();
        const forward = this.getForward();
        const right = this.getRight();
        let forwardSpeed = this.velocity.dot(forward);
        let lateralSpeed = this.velocity.dot(right);
        const onRoad = world ? world.isOnRoad(this.position.x, this.position.z) : true;
        const surfaceFactor = onRoad ? 1 : 0.58;
        const speedRatio = THREE.MathUtils.clamp(Math.abs(forwardSpeed) / this.spec.maxSpeed, 0, 1);
        const maxSteering = this.spec.maxSteeringAngle * (1 - speedRatio * 0.72);
        const targetSteering = steerInput * maxSteering;
        this.steeringAngle += (targetSteering - this.steeringAngle) * Math.min(1, this.spec.steeringSpeed * deltaTime);

        if (throttle > 0) {
            if (forwardSpeed < -0.5) {
                forwardSpeed += this.spec.brakingForce * deltaTime;
            } else {
                const powerFade = 1 - THREE.MathUtils.clamp(forwardSpeed / this.spec.maxSpeed, 0, 1) * 0.65;
                forwardSpeed += this.spec.acceleration * surfaceFactor * powerFade * deltaTime;
            }
        }

        if (brake > 0) {
            if (forwardSpeed > 0.5) {
                forwardSpeed -= this.spec.brakingForce * deltaTime;
            } else {
                forwardSpeed -= this.spec.acceleration * 0.45 * surfaceFactor * deltaTime;
            }
        }

        if (throttle === 0 && brake === 0) {
            const resistance = (onRoad ? 1.4 : 4) * deltaTime;
            if (Math.abs(forwardSpeed) <= resistance) {
                forwardSpeed = 0;
            } else {
                forwardSpeed -= Math.sign(forwardSpeed) * resistance;
            }
        }

        if (handbrake > 0) {
            forwardSpeed *= Math.exp(-1.25 * deltaTime);
        }

        forwardSpeed -= forwardSpeed * Math.abs(forwardSpeed) * 0.0011 * deltaTime;
        const speedLimit = this.spec.maxSpeed * (onRoad ? 1 : 0.58);
        forwardSpeed = THREE.MathUtils.clamp(forwardSpeed, -12, speedLimit);
        this.velocity.copy(forward).multiplyScalar(forwardSpeed).addScaledVector(right, lateralSpeed);

        if (Math.abs(forwardSpeed) > 0.15) {
            let yawRate = (forwardSpeed / this.spec.wheelbase) * Math.tan(this.steeringAngle) * this.spec.handling;
            if (handbrake > 0) {
                yawRate *= 1.35;
            }
            const maxYawRate = THREE.MathUtils.lerp(1.8, 0.65, speedRatio);
            yawRate = THREE.MathUtils.clamp(yawRate, -maxYawRate, maxYawRate);
            this.heading += yawRate * deltaTime;
        }

        const newForward = this.getForward();
        const newRight = this.getRight();
        let newForwardSpeed = this.velocity.dot(newForward);
        let newLateralSpeed = this.velocity.dot(newRight);
        const grip = (handbrake > 0 ? this.spec.driftGrip : this.spec.grip) * (onRoad ? 1 : 0.7);
        newLateralSpeed *= Math.exp(-grip * deltaTime);
        newLateralSpeed = THREE.MathUtils.clamp(newLateralSpeed, -this.spec.maxSpeed * 0.55, this.spec.maxSpeed * 0.55);
        this.velocity.copy(newForward).multiplyScalar(newForwardSpeed).addScaledVector(newRight, newLateralSpeed);
        this.position.addScaledVector(this.velocity, deltaTime);
        this.forwardSpeed = newForwardSpeed;
        this.lateralSpeed = newLateralSpeed;
        this.drifting = Math.abs(newLateralSpeed) > 1.8 && Math.abs(newForwardSpeed) > 3;
        this.collisionImpulse = Math.max(0, this.collisionImpulse - deltaTime * 2);

        if (world) {
            world.resolveCollisions(this);
        }
        this.syncMesh(deltaTime, brake);
    }

    syncMesh(deltaTime = 0, brake = 0) {
        this.carGroup.position.copy(this.position);
        this.carGroup.rotation.y = this.heading;
        const speedFactor = THREE.MathUtils.clamp(Math.abs(this.forwardSpeed) / 25, 0, 1);
        const targetRoll = -this.steeringAngle * speedFactor * 0.12;
        this.bodyGroup.rotation.z += (targetRoll - this.bodyGroup.rotation.z) * Math.min(1, deltaTime * 8);
        this.bodyGroup.rotation.x += ((brake > 0 ? 0.035 : -0.015) - this.bodyGroup.rotation.x) * Math.min(1, deltaTime * 5);

        for (let wheelGroup of this.wheels) {
            const { front, wheel } = wheelGroup.userData;
            wheel.rotation.x -= this.forwardSpeed * deltaTime / this.spec.wheelRadius;
            if (front) {
                wheelGroup.rotation.y = this.steeringAngle;
            }
        }

        for (let material of this.taillights) {
            material.emissiveIntensity = brake > 0 ? 1.5 : 0.45;
        }
    }

    reset(options = {}) {
        this.position.set(options.x || 0, 0.08, options.z || 0);
        this.heading = options.heading || 0;
        this.velocity.set(0, 0, 0);
        this.forwardSpeed = 0;
        this.lateralSpeed = 0;
        this.steeringAngle = 0;
        this.drifting = false;
        this.collisionImpulse = 0;
        this.syncMesh();
    }

    getSpeedKMH() {
        return this.velocity.length() * 3.6;
    }

    getMaxSpeedKMH() {
        return this.spec.maxSpeed * 3.6;
    }

    getGear() {
        if (this.forwardSpeed < -0.5) return 'R';
        if (this.velocity.length() < 0.5) return 'N';
        return 'D';
    }

    getPosition() {
        return this.position;
    }

    getRotation() {
        return this.heading;
    }
}
