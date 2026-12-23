import * as THREE from 'three';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.worldSize = 500;
        this.roadWidth = 12;
        
        this.setupLighting();
        this.createGround();
        this.createRoads();
        this.createHighway();
        this.createBuildings();
        this.createTrees();
        this.createStreetLights();
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);
        
        // Directional sun light with shadows
        const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
        sunLight.position.set(100, 200, 100);
        sunLight.castShadow = true;
        
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 500;
        sunLight.shadow.camera.left = -250;
        sunLight.shadow.camera.right = 250;
        sunLight.shadow.camera.top = 250;
        sunLight.shadow.camera.bottom = -250;
        sunLight.shadow.bias = -0.0001;
        
        this.scene.add(sunLight);
        
        // Sky
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 100, 400);
    }

    createGround() {
        // Grass ground
        const groundGeometry = new THREE.PlaneGeometry(this.worldSize, this.worldSize, 64, 64);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a7c3f,
            roughness: 0.9,
            metalness: 0.1,
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Add some terrain variation with vertices
        const vertices = groundGeometry.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
            const x = vertices.getX(i);
            const y = vertices.getY(i);
            // Keep roads flat, add slight variation elsewhere
            const distFromCenter = Math.sqrt(x * x + y * y);
            if (distFromCenter > 50) {
                const height = Math.sin(x * 0.02) * Math.cos(y * 0.02) * 2;
                vertices.setZ(i, height);
            }
        }
        groundGeometry.computeVertexNormals();
    }

    createRoads() {
        const roadMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.8,
            metalness: 0.2,
        });
        
        const lineMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.5,
        });
        
        // Main horizontal road
        this.createRoadSegment(0, 0, this.worldSize, this.roadWidth, 'horizontal', roadMaterial, lineMaterial);
        
        // Main vertical road
        this.createRoadSegment(0, 0, this.roadWidth, this.worldSize, 'vertical', roadMaterial, lineMaterial);
        
        // Secondary roads
        const offsets = [-150, -75, 75, 150];
        offsets.forEach(offset => {
            this.createRoadSegment(offset, 0, this.roadWidth * 0.7, this.worldSize, 'vertical', roadMaterial, lineMaterial);
            this.createRoadSegment(0, offset, this.worldSize, this.roadWidth * 0.7, 'horizontal', roadMaterial, lineMaterial);
        });
    }

    createRoadSegment(x, z, width, length, orientation, roadMaterial, lineMaterial) {
        const roadGroup = new THREE.Group();
        
        // Road surface
        const roadGeo = orientation === 'horizontal'
            ? new THREE.PlaneGeometry(length, width)
            : new THREE.PlaneGeometry(width, length);
        const road = new THREE.Mesh(roadGeo, roadMaterial);
        road.rotation.x = -Math.PI / 2;
        road.position.set(x, 0.01, z);
        road.receiveShadow = true;
        roadGroup.add(road);
        
        // Center line (dashed)
        const dashLength = 4;
        const dashGap = 4;
        const totalLength = orientation === 'horizontal' ? length : length;
        
        for (let i = -totalLength / 2; i < totalLength / 2; i += dashLength + dashGap) {
            const dashGeo = orientation === 'horizontal'
                ? new THREE.PlaneGeometry(dashLength, 0.3)
                : new THREE.PlaneGeometry(0.3, dashLength);
            const dash = new THREE.Mesh(dashGeo, lineMaterial);
            dash.rotation.x = -Math.PI / 2;
            
            if (orientation === 'horizontal') {
                dash.position.set(x + i + dashLength / 2, 0.02, z);
            } else {
                dash.position.set(x, 0.02, z + i + dashLength / 2);
            }
            roadGroup.add(dash);
        }
        
        // Side lines
        const sideLineOffset = (orientation === 'horizontal' ? width : width) / 2 - 0.5;
        const sideLineLength = orientation === 'horizontal' ? length : length;
        const sideLineGeo = orientation === 'horizontal'
            ? new THREE.PlaneGeometry(sideLineLength, 0.2)
            : new THREE.PlaneGeometry(0.2, sideLineLength);
        
        for (let side of [-1, 1]) {
            const sideLine = new THREE.Mesh(sideLineGeo, lineMaterial);
            sideLine.rotation.x = -Math.PI / 2;
            
            if (orientation === 'horizontal') {
                sideLine.position.set(x, 0.02, z + side * sideLineOffset);
            } else {
                sideLine.position.set(x + side * sideLineOffset, 0.02, z);
            }
            roadGroup.add(sideLine);
        }
        
        this.scene.add(roadGroup);
    }

    createHighway() {
        const highwayGroup = new THREE.Group();
        const highwayMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a2a,
            roughness: 0.7,
            metalness: 0.3,
        });
        
        // Elevated highway
        const highwayY = 8;
        const highwayWidth = 16;
        const highwayLength = this.worldSize;
        
        // Highway deck
        const deckGeo = new THREE.PlaneGeometry(highwayWidth, highwayLength);
        const deck = new THREE.Mesh(deckGeo, highwayMaterial);
        deck.rotation.x = -Math.PI / 2;
        deck.position.set(0, highwayY, 0);
        deck.receiveShadow = true;
        highwayGroup.add(deck);
        
        // Support pillars
        const pillarGeo = new THREE.CylinderGeometry(1, 1.5, highwayY, 8);
        const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0x666666 });
        
        for (let z = -this.worldSize / 2 + 20; z < this.worldSize / 2; z += 40) {
            for (let x of [-highwayWidth / 2 + 2, highwayWidth / 2 - 2]) {
                const pillar = new THREE.Mesh(pillarGeo, pillarMaterial);
                pillar.position.set(x, highwayY / 2, z);
                pillar.castShadow = true;
                pillar.receiveShadow = true;
                highwayGroup.add(pillar);
            }
        }
        
        // Highway barriers
        const barrierGeo = new THREE.BoxGeometry(0.5, 1, highwayLength);
        const barrierMaterial = new THREE.MeshStandardMaterial({ color: 0x888888 });
        
        for (let side of [-1, 1]) {
            const barrier = new THREE.Mesh(barrierGeo, barrierMaterial);
            barrier.position.set(side * (highwayWidth / 2 - 0.25), highwayY + 0.5, 0);
            barrier.castShadow = true;
            highwayGroup.add(barrier);
        }
        
        // Highway lane markings
        const laneLineMat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
        for (let lane of [-4, 0, 4]) {
            for (let z = -highwayLength / 2; z < highwayLength / 2; z += 8) {
                const dashGeo = new THREE.PlaneGeometry(0.3, 4);
                const dash = new THREE.Mesh(dashGeo, laneLineMat);
                dash.rotation.x = -Math.PI / 2;
                dash.position.set(lane, highwayY + 0.02, z);
                highwayGroup.add(dash);
            }
        }
        
        // Ramps to access highway
        this.createHighwayRamp(-this.worldSize / 2 + 30, highwayY, highwayGroup);
        this.createHighwayRamp(this.worldSize / 2 - 30, highwayY, highwayGroup, true);
        
        this.scene.add(highwayGroup);
    }

    createHighwayRamp(z, height, parent, flip = false) {
        const rampLength = 40;
        const rampWidth = 16;
        const rampGeo = new THREE.PlaneGeometry(rampWidth, rampLength);
        const rampMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a });
        
        const ramp = new THREE.Mesh(rampGeo, rampMat);
        ramp.rotation.x = -Math.PI / 2;
        
        const angle = Math.atan2(height, rampLength);
        ramp.rotation.x += flip ? angle : -angle;
        
        const rampZ = flip ? z - rampLength / 2 : z + rampLength / 2;
        ramp.position.set(0, height / 2, rampZ);
        ramp.receiveShadow = true;
        parent.add(ramp);
    }

    createBuildings() {
        const buildingColors = [
            0x8B4513, 0xA0522D, 0xCD853F, 0xDEB887,
            0xF5DEB3, 0xFFE4B5, 0xFFEBCD, 0xF5F5DC,
            0x696969, 0x778899, 0x808080, 0xA9A9A9,
        ];
        
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x87ceeb,
            emissive: 0x87ceeb,
            emissiveIntensity: 0.3,
            metalness: 0.9,
            roughness: 0.1,
        });
        
        // Place buildings in blocks between roads
        const blockSize = 75;
        const buildingPositions = [
            [-112, -112], [-37, -112], [37, -112], [112, -112],
            [-112, -37], [112, -37],
            [-112, 37], [112, 37],
            [-112, 112], [-37, 112], [37, 112], [112, 112],
        ];
        
        buildingPositions.forEach(([x, z]) => {
            const numBuildings = 2 + Math.floor(Math.random() * 3);
            
            for (let i = 0; i < numBuildings; i++) {
                const offsetX = (Math.random() - 0.5) * (blockSize - 20);
                const offsetZ = (Math.random() - 0.5) * (blockSize - 20);
                
                const width = 8 + Math.random() * 12;
                const depth = 8 + Math.random() * 12;
                const height = 10 + Math.random() * 40;
                
                const color = buildingColors[Math.floor(Math.random() * buildingColors.length)];
                const buildingMat = new THREE.MeshStandardMaterial({
                    color: color,
                    roughness: 0.8,
                    metalness: 0.2,
                });
                
                const buildingGeo = new THREE.BoxGeometry(width, height, depth);
                const building = new THREE.Mesh(buildingGeo, buildingMat);
                building.position.set(x + offsetX, height / 2, z + offsetZ);
                building.castShadow = true;
                building.receiveShadow = true;
                this.scene.add(building);
                
                // Add windows
                this.addBuildingWindows(building, width, height, depth, windowMaterial);
            }
        });
    }

    addBuildingWindows(building, width, height, depth, windowMaterial) {
        const windowGeo = new THREE.PlaneGeometry(1, 1.5);
        const floors = Math.floor(height / 4);
        const colsX = Math.floor(width / 3);
        const colsZ = Math.floor(depth / 3);
        
        // Front and back windows
        for (let floor = 0; floor < floors; floor++) {
            const y = floor * 4 + 2;
            for (let col = 0; col < colsX; col++) {
                const x = (col - colsX / 2 + 0.5) * 3;
                
                const frontWindow = new THREE.Mesh(windowGeo, windowMaterial);
                frontWindow.position.set(x, y, depth / 2 + 0.01);
                building.add(frontWindow);
                
                const backWindow = new THREE.Mesh(windowGeo, windowMaterial);
                backWindow.position.set(x, y, -depth / 2 - 0.01);
                backWindow.rotation.y = Math.PI;
                building.add(backWindow);
            }
        }
        
        // Side windows
        for (let floor = 0; floor < floors; floor++) {
            const y = floor * 4 + 2;
            for (let col = 0; col < colsZ; col++) {
                const z = (col - colsZ / 2 + 0.5) * 3;
                
                const leftWindow = new THREE.Mesh(windowGeo, windowMaterial);
                leftWindow.position.set(-width / 2 - 0.01, y, z);
                leftWindow.rotation.y = -Math.PI / 2;
                building.add(leftWindow);
                
                const rightWindow = new THREE.Mesh(windowGeo, windowMaterial);
                rightWindow.position.set(width / 2 + 0.01, y, z);
                rightWindow.rotation.y = Math.PI / 2;
                building.add(rightWindow);
            }
        }
    }

    createTrees() {
        const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
        const leafMaterials = [
            new THREE.MeshStandardMaterial({ color: 0x2d5016 }),
            new THREE.MeshStandardMaterial({ color: 0x3a5f0b }),
            new THREE.MeshStandardMaterial({ color: 0x4a7c3f }),
        ];
        
        // Place trees away from roads
        const treeCount = 200;
        for (let i = 0; i < treeCount; i++) {
            const x = (Math.random() - 0.5) * (this.worldSize - 40);
            const z = (Math.random() - 0.5) * (this.worldSize - 40);
            
            // Avoid roads
            if (this.isNearRoad(x, z)) continue;
            
            const treeGroup = new THREE.Group();
            
            const trunkHeight = 2 + Math.random() * 2;
            const trunkGeo = new THREE.CylinderGeometry(0.2, 0.3, trunkHeight, 6);
            const trunk = new THREE.Mesh(trunkGeo, trunkMaterial);
            trunk.position.y = trunkHeight / 2;
            trunk.castShadow = true;
            treeGroup.add(trunk);
            
            const leafMat = leafMaterials[Math.floor(Math.random() * leafMaterials.length)];
            const leafCount = 2 + Math.floor(Math.random() * 3);
            
            for (let j = 0; j < leafCount; j++) {
                const radius = 1.5 + Math.random() * 1.5;
                const leafGeo = new THREE.SphereGeometry(radius, 8, 8);
                const leaves = new THREE.Mesh(leafGeo, leafMat);
                leaves.position.set(
                    (Math.random() - 0.5) * 2,
                    trunkHeight + Math.random() * 2,
                    (Math.random() - 0.5) * 2
                );
                leaves.castShadow = true;
                treeGroup.add(leaves);
            }
            
            treeGroup.position.set(x, 0, z);
            this.scene.add(treeGroup);
        }
    }

    createStreetLights() {
        const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });
        const lightMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffaa,
            emissive: 0xffffaa,
            emissiveIntensity: 0.8,
        });
        
        const spacing = 30;
        const offset = 8;
        
        // Along main roads
        for (let i = -this.worldSize / 2 + spacing; i < this.worldSize / 2; i += spacing) {
            // Horizontal road lights
            for (let side of [-1, 1]) {
                this.createStreetLight(i, side * offset, poleMaterial, lightMaterial);
            }
            // Vertical road lights
            for (let side of [-1, 1]) {
                this.createStreetLight(side * offset, i, poleMaterial, lightMaterial);
            }
        }
    }

    createStreetLight(x, z, poleMaterial, lightMaterial) {
        const group = new THREE.Group();
        
        const poleGeo = new THREE.CylinderGeometry(0.1, 0.15, 6, 6);
        const pole = new THREE.Mesh(poleGeo, poleMaterial);
        pole.position.y = 3;
        pole.castShadow = true;
        group.add(pole);
        
        const armGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6);
        const arm = new THREE.Mesh(armGeo, poleMaterial);
        arm.rotation.z = Math.PI / 2;
        arm.position.set(0.75, 6, 0);
        group.add(arm);
        
        const lightGeo = new THREE.SphereGeometry(0.2, 8, 8);
        const light = new THREE.Mesh(lightGeo, lightMaterial);
        light.position.set(1.5, 5.9, 0);
        group.add(light);
        
        group.position.set(x, 0, z);
        this.scene.add(group);
    }

    isNearRoad(x, z) {
        const roadOffsets = [0, -150, -75, 75, 150];
        const roadHalfWidth = this.roadWidth / 2 + 5;
        
        for (let offset of roadOffsets) {
            if (Math.abs(x - offset) < roadHalfWidth) return true;
            if (Math.abs(z - offset) < roadHalfWidth) return true;
        }
        
        // Also check highway area
        if (Math.abs(x) < 12) return true;
        
        return false;
    }
}
