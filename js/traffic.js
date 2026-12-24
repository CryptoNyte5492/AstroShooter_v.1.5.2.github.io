import * as THREE from 'three';
import { CAR_SPECS, createCarMesh } from './car.js';

export class TrafficManager {
    constructor(scene, world, count = 10) {
        this.scene = scene;
        this.world = world;
        this.cars = [];
        const routes = world.roads.filter(road => road.length > 300);
        const colors = [0xe0e0e0, 0x4f83cc, 0xd9d9d9, 0x59636e, 0xb84a4a, 0x4a9b72, 0xd7b34c, 0x8b5fbf];
        for (let i = 0; i < count; i++) {
            const road = routes[i % routes.length];
            const direction = i % 2 === 0 ? 1 : -1;
            const baseSpec = CAR_SPECS[i % CAR_SPECS.length];
            const spec = {
                ...baseSpec,
                color: colors[i % colors.length],
                accent: 0x252525
            };
            const model = createCarMesh(spec, false);
            this.scene.add(model.group);
            const car = {
                road,
                direction,
                lane: (i % 4 < 2 ? -1 : 1) * road.width * 0.22,
                distance: 35 + (i * 137) % Math.max(1, road.length - 70),
                speed: 9 + (i % 4) * 2,
                cruiseSpeed: 10 + (i % 4) * 2.5,
                model,
                position: new THREE.Vector3(),
                heading: 0,
                velocity: new THREE.Vector3(),
                radius: Math.max(spec.width, spec.length) * 0.28
            };
            this.updatePose(car);
            if (car.position.distanceTo(new THREE.Vector3(0, 0, 100)) < 38) {
                car.distance = (car.distance + 170) % (road.length - 70);
                this.updatePose(car);
            }
            this.cars.push(car);
        }
    }

    updatePose(car) {
        const baseDirection = car.road.direction;
        const forward = baseDirection.clone().multiplyScalar(car.direction);
        const right = new THREE.Vector3(forward.z, 0, -forward.x);
        const along = car.distance - car.road.length / 2;
        car.position.copy(car.road.center)
            .addScaledVector(baseDirection, along)
            .addScaledVector(right, car.lane);
        car.position.y = 0.08;
        car.heading = Math.atan2(forward.x, forward.z);
        car.velocity.copy(forward).multiplyScalar(car.speed);
        car.model.group.position.copy(car.position);
        car.model.group.rotation.y = car.heading;
    }

    update(deltaTime, player) {
        for (let car of this.cars) {
            const forward = new THREE.Vector3(Math.sin(car.heading), 0, Math.cos(car.heading));
            let targetSpeed = car.cruiseSpeed;
            const signal = this.world.getNearbySignal(car.position, forward);
            if (signal && signal.distance < 22) {
                if (signal.light.state === 'red') targetSpeed = 0;
                if (signal.light.state === 'yellow' && signal.distance < 14) targetSpeed = Math.min(targetSpeed, 4);
            }

            for (let other of this.cars) {
                if (other === car || other.road !== car.road || other.direction !== car.direction) continue;
                const gap = (other.distance - car.distance) * car.direction;
                if (gap > 0 && gap < 15) {
                    targetSpeed = Math.min(targetSpeed, Math.max(0, other.speed - 2));
                }
            }

            if (player) {
                const dx = player.position.x - car.position.x;
                const dz = player.position.z - car.position.z;
                const ahead = dx * forward.x + dz * forward.z;
                const lateral = Math.abs(dx * forward.z - dz * forward.x);
                if (ahead > 0 && ahead < 11 && lateral < 3) {
                    targetSpeed = 0;
                }
            }

            const acceleration = targetSpeed > car.speed ? 4.5 : 16;
            car.speed += THREE.MathUtils.clamp(targetSpeed - car.speed, -acceleration * deltaTime, acceleration * deltaTime);
            car.distance += car.speed * car.direction * deltaTime;
            if (car.distance > car.road.length - 15) car.distance = 15;
            if (car.distance < 15) car.distance = car.road.length - 15;
            this.updatePose(car);

            for (let wheelGroup of car.model.wheels) {
                wheelGroup.userData.wheel.rotation.x -= car.speed * deltaTime / 0.36;
            }
            for (let material of car.model.taillights) {
                material.emissiveIntensity = targetSpeed === 0 ? 1.2 : 0.4;
            }
        }
    }

    resolvePlayerCollisions(player) {
        for (let car of this.cars) {
            let dx = player.position.x - car.position.x;
            let dz = player.position.z - car.position.z;
            let distance = Math.hypot(dx, dz);
            const minimumDistance = player.collisionRadius + car.radius;
            if (distance >= minimumDistance) continue;
            if (distance < 0.001) {
                dx = 1;
                dz = 0;
                distance = 1;
            }
            const normalX = dx / distance;
            const normalZ = dz / distance;
            const overlap = minimumDistance - distance;
            player.position.x += normalX * overlap;
            player.position.z += normalZ * overlap;
            const relativeVelocityX = player.velocity.x - car.velocity.x;
            const relativeVelocityZ = player.velocity.z - car.velocity.z;
            const normalVelocity = relativeVelocityX * normalX + relativeVelocityZ * normalZ;
            if (normalVelocity < 0) {
                player.velocity.x -= normalX * normalVelocity * 1.4;
                player.velocity.z -= normalZ * normalVelocity * 1.4;
                player.collisionImpulse = Math.max(player.collisionImpulse, Math.min(1, Math.abs(normalVelocity) * 0.08 + 0.35));
            }
            car.speed *= 0.45;
        }
    }

    getPositions() {
        return this.cars.map(car => car.position);
    }
}
