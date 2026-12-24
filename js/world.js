import * as THREE from 'three';

function worldRandom(seed) {
    return function () {
        seed |= 0;
        seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

function worldCanvasTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    draw(context, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

function worldRoadTexture(type) {
    return worldCanvasTexture(128, 256, (context, width, height) => {
        context.fillStyle = type === 'highway' ? '#30343a' : '#3b3f45';
        context.fillRect(0, 0, width, height);
        for (let i = 0; i < 900; i++) {
            const shade = 45 + Math.floor(Math.random() * 35);
            context.fillStyle = `rgba(${shade},${shade},${shade},0.22)`;
            context.fillRect(Math.random() * width, Math.random() * height, 2, 2);
        }
        context.fillStyle = '#e8e8e8';
        context.fillRect(7, 0, 3, height);
        context.fillRect(width - 10, 0, 3, height);
        if (type === 'highway') {
            context.fillStyle = '#f2c94c';
            context.fillRect(width / 2 - 5, 0, 3, height);
            context.fillRect(width / 2 + 2, 0, 3, height);
            context.fillStyle = '#e8e8e8';
            for (let y = 0; y < height; y += 64) {
                context.fillRect(width * 0.25 - 1, y, 2, 32);
                context.fillRect(width * 0.75 - 1, y, 2, 32);
            }
        } else {
            context.fillStyle = '#f2c94c';
            for (let y = 0; y < height; y += 64) {
                context.fillRect(width / 2 - 1, y, 3, 32);
            }
        }
    });
}

function worldBuildingTexture(color) {
    return worldCanvasTexture(128, 256, (context, width, height) => {
        context.fillStyle = color;
        context.fillRect(0, 0, width, height);
        context.fillStyle = 'rgba(255,255,255,0.12)';
        for (let y = 12; y < height; y += 32) {
            for (let x = 12; x < width; x += 28) {
                context.fillRect(x, y, 15, 18);
                context.fillStyle = 'rgba(20,45,65,0.75)';
                context.fillRect(x + 2, y + 2, 11, 14);
                context.fillStyle = 'rgba(255,255,255,0.12)';
            }
        }
    });
}

function worldSignTexture(title, subtitle, background) {
    return worldCanvasTexture(256, 128, (context, width, height) => {
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);
        context.strokeStyle = '#ffffff';
        context.lineWidth = 6;
        context.strokeRect(5, 5, width - 10, height - 10);
        context.fillStyle = '#ffffff';
        context.textAlign = 'center';
        context.font = 'bold 25px Arial';
        context.fillText(title, width / 2, 52);
        context.font = '18px Arial';
        context.fillText(subtitle, width / 2, 84);
    });
}

function worldDistanceToSegment(x, z, road) {
    const dx = road.x2 - road.x1;
    const dz = road.z2 - road.z1;
    const lengthSquared = dx * dx + dz * dz;
    const t = lengthSquared === 0 ? 0 : THREE.MathUtils.clamp(((x - road.x1) * dx + (z - road.z1) * dz) / lengthSquared, 0, 1);
    const closestX = road.x1 + t * dx;
    const closestZ = road.z1 + t * dz;
    return Math.hypot(x - closestX, z - closestZ);
}

export class World {
    constructor(scene) {
        this.scene = scene;
        this.worldSize = 1400;
        this.halfSize = 700;
        this.roadCoords = [-600, -400, -200, 0, 200, 400, 600];
        this.roads = [];
        this.colliders = [];
        this.trafficLights = [];
        this.random = worldRandom(0x51a7e);
        this.time = 0;
        this.setupLighting();
        this.createGround();
        this.createRoadNetwork();
        this.createCity();
        this.createCountryside();
        this.createTrees();
        this.createStreetLights();
        this.createTrafficLights();
        this.createRoadSigns();
        this.update(0);
    }

    setupLighting() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.42);
        this.scene.add(ambientLight);
        const hemisphereLight = new THREE.HemisphereLight(0xcfe8ff, 0x4a6b35, 0.55);
        this.scene.add(hemisphereLight);
        this.sunLight = new THREE.DirectionalLight(0xfff5e6, 1.15);
        this.sunLight.position.set(100, 200, 100);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 600;
        this.sunLight.shadow.camera.left = -190;
        this.sunLight.shadow.camera.right = 190;
        this.sunLight.shadow.camera.top = 190;
        this.sunLight.shadow.camera.bottom = -190;
        this.sunLight.shadow.bias = -0.0001;
        this.scene.add(this.sunLight);
        this.scene.add(this.sunLight.target);
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 220, 950);
    }

    createGround() {
        const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x4a7c3f, roughness: 0.95 });
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(this.worldSize, this.worldSize), groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.03;
        ground.receiveShadow = true;
        this.scene.add(ground);
        const cityGround = new THREE.Mesh(
            new THREE.PlaneGeometry(850, 850),
            new THREE.MeshStandardMaterial({ color: 0x858b83, roughness: 0.95 })
        );
        cityGround.rotation.x = -Math.PI / 2;
        cityGround.position.y = -0.01;
        cityGround.receiveShadow = true;
        this.scene.add(cityGround);
    }

    addRoad(x1, z1, x2, z2, width, type = 'street') {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const length = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        const texture = worldRoadTexture(type).clone();
        texture.needsUpdate = true;
        texture.repeat.set(1, length / 32);
        const material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.88,
            metalness: 0.08
        });
        const geometry = new THREE.PlaneGeometry(width, length);
        geometry.rotateX(-Math.PI / 2);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set((x1 + x2) / 2, 0.035 + this.roads.length * 0.0001, (z1 + z2) / 2);
        mesh.rotation.y = angle;
        mesh.receiveShadow = true;
        this.scene.add(mesh);
        this.roads.push({
            x1, z1, x2, z2, width, type, length, angle,
            center: new THREE.Vector3((x1 + x2) / 2, 0, (z1 + z2) / 2),
            direction: new THREE.Vector3(dx / length, 0, dz / length)
        });
    }

    createRoadNetwork() {
        for (let coordinate of this.roadCoords) {
            const highway = coordinate === 0;
            const width = highway ? 26 : 14;
            const type = highway ? 'highway' : 'street';
            this.addRoad(coordinate, -680, coordinate, 680, width, type);
            this.addRoad(-680, coordinate, 680, coordinate, width, type);
        }
        this.addRoad(-660, -660, 660, -660, 12, 'scenic');
        this.addRoad(660, -660, 660, 660, 12, 'scenic');
        this.addRoad(660, 660, -660, 660, 12, 'scenic');
        this.addRoad(-660, 660, -660, -660, 12, 'scenic');
        this.addRoad(-680, 420, -420, 680, 12, 'scenic');
        this.addRoad(420, -680, 680, -420, 12, 'scenic');
    }

    isOnRoad(x, z) {
        for (let road of this.roads) {
            if (worldDistanceToSegment(x, z, road) <= road.width / 2) {
                return true;
            }
        }
        return false;
    }

    isNearRoad(x, z, padding = 0) {
        for (let road of this.roads) {
            if (worldDistanceToSegment(x, z, road) <= road.width / 2 + padding) {
                return true;
            }
        }
        return false;
    }

    canPlace(x, z, width, depth, padding = 4) {
        if (this.isNearRoad(x, z, Math.max(width, depth) / 2 + padding)) {
            return false;
        }
        for (let collider of this.colliders) {
            if (
                x + width / 2 + padding > collider.minX &&
                x - width / 2 - padding < collider.maxX &&
                z + depth / 2 + padding > collider.minZ &&
                z - depth / 2 - padding < collider.maxZ
            ) {
                return false;
            }
        }
        return true;
    }

    addCollider(x, z, width, depth) {
        this.colliders.push({
            minX: x - width / 2,
            maxX: x + width / 2,
            minZ: z - depth / 2,
            maxZ: z + depth / 2
        });
    }

    createCity() {
        const colors = ['#788b99', '#a79b8c', '#687b88', '#b7ad9c', '#806f64', '#91a3ad'];
        const facadeMaterials = colors.map(color => new THREE.MeshStandardMaterial({
            map: worldBuildingTexture(color),
            roughness: 0.72,
            metalness: 0.18
        }));
        const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x454d55, roughness: 0.85 });
        const materials = facadeMaterials.map(facade => [facade, facade, roofMaterial, roofMaterial, facade, facade]);
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        for (let xIndex = 0; xIndex < this.roadCoords.length - 1; xIndex++) {
            for (let zIndex = 0; zIndex < this.roadCoords.length - 1; zIndex++) {
                const x0 = this.roadCoords[xIndex];
                const x1 = this.roadCoords[xIndex + 1];
                const z0 = this.roadCoords[zIndex];
                const z1 = this.roadCoords[zIndex + 1];
                const centerX = (x0 + x1) / 2;
                const centerZ = (z0 + z1) / 2;
                const urban = Math.abs(centerX) < 430 && Math.abs(centerZ) < 430;
                const neighborhood = Math.abs(centerX) < 630 && Math.abs(centerZ) < 630;
                if (!urban && !neighborhood) continue;
                const minX = x0 + 20;
                const maxX = x1 - 20;
                const minZ = z0 + 20;
                const maxZ = z1 - 20;
                const count = urban ? (this.random() > 0.35 ? 2 : 1) : 1;
                for (let i = 0; i < count; i++) {
                    const width = urban ? 24 + this.random() * 28 : 14 + this.random() * 10;
                    const depth = urban ? 24 + this.random() * 28 : 14 + this.random() * 10;
                    if (maxX - minX < width + 8 || maxZ - minZ < depth + 8) continue;
                    const x = minX + width / 2 + this.random() * (maxX - minX - width);
                    const z = minZ + depth / 2 + this.random() * (maxZ - minZ - depth);
                    if (!this.canPlace(x, z, width, depth, 5)) continue;
                    const height = urban ? 18 + this.random() * 58 : 6 + this.random() * 5;
                    const material = materials[Math.floor(this.random() * materials.length)];
                    const building = new THREE.Mesh(geometry, material);
                    building.scale.set(width, height, depth);
                    building.position.set(x, height / 2 + 0.04, z);
                    building.castShadow = true;
                    building.receiveShadow = true;
                    this.scene.add(building);
                    this.addCollider(x, z, width, depth);
                    if (urban && height > 45) {
                        const roofDetail = new THREE.Mesh(
                            new THREE.BoxGeometry(width * 0.35, 3, depth * 0.35),
                            roofMaterial
                        );
                        roofDetail.position.set(x, height + 1.5, z);
                        roofDetail.castShadow = true;
                        this.scene.add(roofDetail);
                    }
                }
            }
        }
    }

    createCountryside() {
        const fieldColors = [0x8fa64f, 0xb0a45a, 0x6f9148, 0xc0b56a];
        const fields = [
            [-520, 520, 150, 100], [520, 520, 170, 110], [-520, -520, 180, 120],
            [520, -520, 150, 100], [-520, 300, 120, 160], [520, -300, 130, 150]
        ];
        fields.forEach((field, index) => {
            const [x, z, width, depth] = field;
            const mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(width, depth),
                new THREE.MeshStandardMaterial({ color: fieldColors[index % fieldColors.length], roughness: 1 })
            );
            mesh.rotation.x = -Math.PI / 2;
            mesh.position.set(x, 0.005, z);
            mesh.receiveShadow = true;
            this.scene.add(mesh);
        });
        const barnMaterial = new THREE.MeshStandardMaterial({ color: 0x9b4d3d, roughness: 0.8 });
        const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x4b3b35, roughness: 0.9 });
        const barnPositions = [[-510, 390], [510, 390], [-510, -390], [510, -390]];
        barnPositions.forEach(([x, z]) => {
            if (!this.canPlace(x, z, 28, 20, 5)) return;
            const barn = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 20), barnMaterial);
            barn.position.set(x, 5, z);
            barn.castShadow = true;
            barn.receiveShadow = true;
            this.scene.add(barn);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(19, 7, 4), roofMaterial);
            roof.position.set(x, 13.5, z);
            roof.rotation.y = Math.PI / 4;
            roof.scale.z = 0.75;
            roof.castShadow = true;
            this.scene.add(roof);
            this.addCollider(x, z, 28, 20);
        });
    }

    createTrees() {
        const positions = [];
        for (let attempt = 0; attempt < 1400 && positions.length < 360; attempt++) {
            const x = (this.random() - 0.5) * 1320;
            const z = (this.random() - 0.5) * 1320;
            if (this.isNearRoad(x, z, 5)) continue;
            let insideBuilding = false;
            for (let collider of this.colliders) {
                if (x > collider.minX - 3 && x < collider.maxX + 3 && z > collider.minZ - 3 && z < collider.maxZ + 3) {
                    insideBuilding = true;
                    break;
                }
            }
            if (insideBuilding) continue;
            if (Math.abs(x) < 430 && Math.abs(z) < 430 && this.random() < 0.72) continue;
            positions.push({ x, z, height: 3 + this.random() * 4, radius: 1.4 + this.random() * 1.4 });
        }
        const trunkGeometry = new THREE.CylinderGeometry(0.22, 0.34, 1, 6);
        const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x76513a, roughness: 1 });
        const leafGeometry = new THREE.SphereGeometry(1, 7, 5);
        const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x2f6b35, roughness: 0.95 });
        const trunks = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, positions.length);
        const leaves = new THREE.InstancedMesh(leafGeometry, leafMaterial, positions.length);
        const dummy = new THREE.Object3D();
        positions.forEach((tree, index) => {
            dummy.position.set(tree.x, tree.height / 2, tree.z);
            dummy.scale.set(1, tree.height, 1);
            dummy.rotation.set(0, 0, 0);
            dummy.updateMatrix();
            trunks.setMatrixAt(index, dummy.matrix);
            dummy.position.set(tree.x, tree.height + tree.radius * 0.45, tree.z);
            dummy.scale.set(tree.radius, tree.radius * 1.25, tree.radius);
            dummy.updateMatrix();
            leaves.setMatrixAt(index, dummy.matrix);
        });
        trunks.instanceMatrix.needsUpdate = true;
        leaves.instanceMatrix.needsUpdate = true;
        trunks.castShadow = true;
        leaves.castShadow = true;
        trunks.receiveShadow = true;
        leaves.receiveShadow = true;
        this.scene.add(trunks, leaves);
    }

    createStreetLights() {
        const positions = [];
        for (let coordinate of [-400, 0, 400]) {
            const width = coordinate === 0 ? 26 : 14;
            for (let along = -560; along <= 560; along += 140) {
                for (let side of [-1, 1]) {
                    positions.push({ x: coordinate + side * (width / 2 + 2), z: along });
                    positions.push({ x: along, z: coordinate + side * (width / 2 + 2) });
                }
            }
        }
        const poleGeometry = new THREE.CylinderGeometry(0.09, 0.14, 6, 6);
        const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x3c4448, roughness: 0.7 });
        const lampGeometry = new THREE.SphereGeometry(0.22, 7, 5);
        const lampMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffcc,
            emissive: 0xffffaa,
            emissiveIntensity: 0.7
        });
        const poles = new THREE.InstancedMesh(poleGeometry, poleMaterial, positions.length);
        const lamps = new THREE.InstancedMesh(lampGeometry, lampMaterial, positions.length);
        const dummy = new THREE.Object3D();
        positions.forEach((position, index) => {
            dummy.position.set(position.x, 3, position.z);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            poles.setMatrixAt(index, dummy.matrix);
            dummy.position.set(position.x, 6.1, position.z);
            dummy.updateMatrix();
            lamps.setMatrixAt(index, dummy.matrix);
        });
        poles.instanceMatrix.needsUpdate = true;
        lamps.instanceMatrix.needsUpdate = true;
        poles.castShadow = true;
        this.scene.add(poles, lamps);
    }

    createTrafficLights() {
        const intersections = [[0, 0], [200, 0], [-200, 0], [0, 200], [0, -200], [400, 400], [-400, -400]];
        const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x252b2e, roughness: 0.7 });
        const housingMaterial = new THREE.MeshStandardMaterial({ color: 0x171b1d, roughness: 0.8 });
        const bulbGeometry = new THREE.SphereGeometry(0.22, 8, 6);
        intersections.forEach(([x, z], index) => {
            const group = new THREE.Group();
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 5, 6), poleMaterial);
            pole.position.y = 2.5;
            pole.castShadow = true;
            group.add(pole);
            const housing = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.8, 0.45), housingMaterial);
            housing.position.y = 4.6;
            group.add(housing);
            const bulbs = [];
            const colors = [0xff3b30, 0xffcc00, 0x34c759];
            colors.forEach((color, bulbIndex) => {
                const material = new THREE.MeshStandardMaterial({
                    color,
                    emissive: color,
                    emissiveIntensity: 0.08
                });
                const bulb = new THREE.Mesh(bulbGeometry, material);
                bulb.position.set(0, 5.15 - bulbIndex * 0.55, 0.25);
                group.add(bulb);
                bulbs.push(material);
            });
            group.position.set(x + 18, 0, z + 18);
            group.rotation.y = index % 2 === 0 ? 0 : Math.PI / 2;
            this.scene.add(group);
            this.trafficLights.push({ x, z, phase: index * 2.7, bulbs, state: 'green' });
        });
    }

    createRoadSigns() {
        const signs = [
            [18, 100, 0, 'CITY CENTER', 'NEXT EXIT', '#167c50'],
            [-18, -100, Math.PI, 'HIGHWAY 01', 'KEEP RIGHT', '#175cd3'],
            [218, 18, Math.PI / 2, 'SCENIC ROUTE', 'RING ROAD', '#7a4d00'],
            [-218, -18, -Math.PI / 2, 'SLOW DOWN', 'CITY LIMIT 50', '#b42318'],
            [418, 18, Math.PI / 2, 'NEIGHBORHOOD', 'DRIVE CAREFULLY', '#167c50'],
            [-418, -18, -Math.PI / 2, 'COUNTRYSIDE', 'FARM ROUTE', '#7a4d00']
        ];
        signs.forEach(([x, z, rotation, title, subtitle, color]) => {
            const group = new THREE.Group();
            const pole = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.1, 3, 6),
                new THREE.MeshStandardMaterial({ color: 0x555b60 })
            );
            pole.position.y = 1.5;
            group.add(pole);
            const sign = new THREE.Mesh(
                new THREE.PlaneGeometry(5, 2.5),
                new THREE.MeshBasicMaterial({ map: worldSignTexture(title, subtitle, color), side: THREE.DoubleSide })
            );
            sign.position.y = 3.4;
            group.add(sign);
            group.position.set(x, 0, z);
            group.rotation.y = rotation;
            this.scene.add(group);
        });
    }

    getNearbySignal(position, forward) {
        let closest = null;
        let closestDistance = 30;
        for (let light of this.trafficLights) {
            const dx = light.x - position.x;
            const dz = light.z - position.z;
            const distance = Math.hypot(dx, dz);
            const ahead = dx * forward.x + dz * forward.z;
            if (ahead > 0 && distance < closestDistance) {
                closest = { light, distance };
                closestDistance = distance;
            }
        }
        return closest;
    }

    getSpawn() {
        return { x: 0, z: 100, heading: 0 };
    }

    resolveCollisions(car) {
        const bound = this.halfSize - 12;
        if (car.position.x < -bound || car.position.x > bound) {
            car.position.x = THREE.MathUtils.clamp(car.position.x, -bound, bound);
            car.velocity.x *= -0.25;
            car.collisionImpulse = Math.max(car.collisionImpulse, 0.5);
        }
        if (car.position.z < -bound || car.position.z > bound) {
            car.position.z = THREE.MathUtils.clamp(car.position.z, -bound, bound);
            car.velocity.z *= -0.25;
            car.collisionImpulse = Math.max(car.collisionImpulse, 0.5);
        }
        const radius = car.collisionRadius;
        for (let collider of this.colliders) {
            const closestX = THREE.MathUtils.clamp(car.position.x, collider.minX, collider.maxX);
            const closestZ = THREE.MathUtils.clamp(car.position.z, collider.minZ, collider.maxZ);
            let dx = car.position.x - closestX;
            let dz = car.position.z - closestZ;
            let distanceSquared = dx * dx + dz * dz;
            if (distanceSquared >= radius * radius) continue;
            let normalX;
            let normalZ;
            let penetration;
            if (distanceSquared < 0.0001) {
                const left = car.position.x - collider.minX;
                const right = collider.maxX - car.position.x;
                const top = car.position.z - collider.minZ;
                const bottom = collider.maxZ - car.position.z;
                const minimum = Math.min(left, right, top, bottom);
                if (minimum === left) {
                    normalX = -1; normalZ = 0; penetration = left + radius;
                } else if (minimum === right) {
                    normalX = 1; normalZ = 0; penetration = right + radius;
                } else if (minimum === top) {
                    normalX = 0; normalZ = -1; penetration = top + radius;
                } else {
                    normalX = 0; normalZ = 1; penetration = bottom + radius;
                }
            } else {
                const distance = Math.sqrt(distanceSquared);
                normalX = dx / distance;
                normalZ = dz / distance;
                penetration = radius - distance;
            }
            car.position.x += normalX * penetration;
            car.position.z += normalZ * penetration;
            const normalVelocity = car.velocity.x * normalX + car.velocity.z * normalZ;
            if (normalVelocity < 0) {
                car.velocity.x -= normalX * normalVelocity * 1.35;
                car.velocity.z -= normalZ * normalVelocity * 1.35;
                car.collisionImpulse = Math.max(car.collisionImpulse, Math.min(1, Math.abs(normalVelocity) * 0.08 + 0.25));
            }
        }
    }

    updateSunTarget(position) {
        this.sunLight.position.set(position.x + 100, 200, position.z + 100);
        this.sunLight.target.position.set(position.x, 0, position.z);
        this.sunLight.target.updateMatrixWorld();
    }

    update(deltaTime) {
        this.time += deltaTime;
        for (let light of this.trafficLights) {
            const cycle = (this.time + light.phase) % 12;
            light.state = cycle < 5 ? 'green' : cycle < 7 ? 'yellow' : 'red';
            const activeIndex = light.state === 'red' ? 0 : light.state === 'yellow' ? 1 : 2;
            light.bulbs.forEach((material, index) => {
                material.emissiveIntensity = index === activeIndex ? 1.5 : 0.08;
            });
        }
    }
}
